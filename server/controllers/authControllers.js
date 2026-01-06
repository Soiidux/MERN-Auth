import User from "../models/userModel.js";
import crypto from 'crypto';
import dotenv from 'dotenv';
import sendMail from "../utils/sendMail.js";
import jwt from 'jsonwebtoken';
import bcrypt from "bcryptjs";
dotenv.config();


export const registerUser = async (req,res) =>{
    //get necessary data from the user
    const { name, email, password } = req.body;
    //check if all the fields are filled
    if(!name || !email || !password){
        return res.status(400).json({message: "Please fill all the fields",success: false});
    }

    try {
        //check if user exists
        const existingUser = await User.findOne({email});
        if(existingUser){
            return res.status(400).json({message:"User already exists",success: false});
        }
        //if user does not exist, create a user
        const user = await User.create({
            name,
            email,
            password
        });
        
        if(!user){
            return res.status(400).json({message: "User not created",success: false});
        }
        
        //create verification tokens and otp and send it to user Email
        const verificationToken = crypto.randomBytes(32).toString('hex');
        const verificationTokenExpiresAt = Date.now() + 24*60*60*1000;
        user.verificationToken = verificationToken;
        user.verificationTokenExpiresAt = verificationTokenExpiresAt;
        await user.save();

        //send verification email to user
        await sendMail('sendFirstMail',user);
        res.status(200).json({message: "User registered successfully",success: true});

    } catch (error) {
        console.log(`Error in registering the user: ${error}`);
        res.status(500).json({message: "Something went wrong",success: false});
    }
}

export const sendVerificationOTP = async (req,res) => {
    try {
        const { token } = req.params;
        if(!token){
            return res.status(400).json({message: "Verification Token is missing from the request.",success: false});
        }
        const user = await User.findOne({verificationToken: token});
        if(!user){
            return res.status(400).json({message: "User not found while checking verification token.",success: false});
        }
        if(user.isVerified){
            return res.status(400).json({message: "User is already verified.",success: false});
        }
        if(user.verificationTokenExpiresAt < Date.now()){
            return res.status(400).json({message: "Verification Token has expired.",success: false});
        }
        if(user.verificationOTPLastSentAt + 60*1000 > Date.now()){
            return res.status(200).json({message: "Verification OTP has been sent recently.",success: false});
        }
        await sendMail('sendVerificationOTP', user);
        res.status(200).json({message: "Verification OTP sent successfully",success: true});
        }
    catch (error) {
        console.log(`Error in checking token and sending OTP: ${error}`);
        res.status(500).json({message: "Something went wrong",success: false});
    }
}

export const verifyVerificationOTP = async (req,res) => {
     try {
            const { token } = req.params;
            const { OTP } = req.body;
            if(!OTP){
                console.log("OTP is missing from the request");
                return res.status(400).json({message: "OTP is missing from the request",success: false});
            }
            const user = await User.findOne({verificationToken: token});
            if(user.verificationTokenExpiresAt < Date.now()){
                console.log("Verification token has expired");
                return res.status(403).json({message: "Verification token has expired",success: false});
            }
            if(user.verificationOTPExpiresAt < Date.now()){
                console.log("Verification OTP has expired");
                return res.status(401).json({message: "Verification OTP has expired",success: false});
            }
            console.log("OTP received from frontend:", OTP);
            console.log("User found:", user);
            console.log("User OTP:", user?.verificationOTP);

            const isMatch = await bcrypt.compare(OTP, user.verificationOTP);
            if(!isMatch){
                
                console.log("Invalid OTP");
                return res.status(401).json({message: "Invalid OTP",success: false});
            }
            user.isVerified = true;
            user.verificationToken = undefined;
            user.verificationOTP = undefined;
            user.verificationTokenExpiresAt = undefined;
            user.verificationOTPExpiresAt = undefined;
            await user.save();
            res.status(200).json({message: "User verified successfully",success: true});

     } catch (error) {
        console.log(`Error while verifying the user: ${error}`);
        res.status(500).json({message: "Something went wrong",success: false});
     }
}



export const login = async (req, res) => {
    try {
        console.log("--- Login attempt received ---");

        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required", success: false });
        }

        const user = await User.findOne({ email });
        if (!user) {
            console.log("Login failed: User not found for email:", email);
            return res.status(401).json({ message: "Invalid credentials", success: false });
        }
        console.log("Step 1: User found.");

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            console.log("Login failed: Password mismatch for user:", email);
            return res.status(401).json({ message: "Invalid credentials", success: false });
        }
        console.log("Step 2: Password matched.");

        if (!user.isVerified) {
            console.log("Login failed: User is not verified.");
            return res.status(403).json({ message: "User not verified, please verify your account to continue", success: false });
        }
        console.log("Step 3: User is verified.");

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
        console.log("Step 4: JWT signed successfully.");

        const cookieOptions = {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production', // Use secure cookies in production
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        };
        res.cookie("token", token, cookieOptions);
        console.log("Step 5: Cookie has been set.");

        res.status(200).json({ message: "Login successful", success: true, token });
        console.log("--- Login successful response sent ---");

    } catch (error) {
        // This will now catch any error and print it clearly
        console.error("!!!!!!!!!!!!!! FATAL ERROR IN LOGIN CONTROLLER !!!!!!!!!!!!!!");
        console.error(error);
        res.status(500).json({ message: "Something went wrong while logging in", success: false });
    }
}

export const logout = async (req,res) => {
    try {
        const cookieOptions = {
            httpOnly: true,
            secure: true
        }
        res.clearCookie("token",cookieOptions);
        res.status(200).json({message: "Logout successful",success: true});
    } catch (error) {
        console.log("Error in logging out: ",error);
        res.status(500).json({message: "Something went wrong while logging out",success: false});
    }
}

export const sendResetPasswordOTP = async (req,res) => {
    try {
        const { email } = req.body;
        if(!email){
            return res.status(400).json({message: "Email is required for password reset",success: false});
        }
        const user = await User.findOne({email});
        if(!user){
            return res.status(400).json({message: "User not found while sending password reset OTP",success: false});
        }
        if(!user.isVerified){
            return res.status(400).json({message: "User is not verified while sending password reset OTP",success: false});
        }
        const resetPasswordToken = crypto.randomBytes(32).toString('hex');
        const resetPasswordTokenExpiresAt = Date.now() + 24*60*60*1000;
        user.resetPasswordToken = resetPasswordToken;
        user.resetPasswordTokenExpiresAt = resetPasswordTokenExpiresAt;
        await user.save();
        await sendMail('sendResetPasswordOTP', user);
        res.status(200).json({message: "Password reset OTP sent successfully",success: true});
    } catch (error) {
        console.log("Error in sending password reset OTP: ",error);
        res.status(500).json({message: "Something went wrong while sending password reset OTP",success: false});
    }
}

export const verifyResetPasswordOTP = async (req,res) => {
    try {
        req.body;
        const { token } = req.params;
        const { OTP } = req.body;
        if(!OTP){
            res.status(400).json({message: "OTP is required for password reset",success: false});
        }
        const user = await User.findOne({resetPasswordToken: token});
        if(!user){
            res.status(400).json({message: "User not found while verifying password reset OTP",success: false});
        }
        if(user.resetPasswordTokenExpiresAt < Date.now()){
            res.status(400).json({message: "Password reset OTP has expired",success: false});
        }
        if(user.resetPasswordOTP !== OTP){
            res.status(400).json({message: "Invalid OTP",success: false});
        }
        res.status(200).json({message: "Password reset OTP verified successfully",success: true});
    } catch (error) {
        console.log("Error in verifying password reset OTP: ",error);
        res.status(500).json({message: "Something went wrong while verifying password reset OTP",success: false});
    }
}

export const changePassword = async (req,res) => {
    try {
        const { newPassword , confirmPassword } = req.body;
        const { token } = req.params;
        if(!newPassword || !confirmPassword){
            return res.status(400).json({message: "New password and confirm password are required for password reset",success: false});
        }
        if(newPassword !== confirmPassword){
            return res.status(400).json({message: "New password and confirm password do not match",success: false});
        }
        const user = await User.findOne({resetPasswordToken: token});
        if(!user){
            return res.status(400).json({message: "User not found while changing password",success: false});
        }
        if(user.resetPasswordTokenExpiresAt < Date.now()){
            return res.status(400).json({message: "Password reset token has expired",success: false});
        }
        user.password = newPassword;
        user.resetPasswordToken = undefined;
        user.resetPasswordTokenExpiresAt = undefined;
        await user.save();
        res.status(200).json({message: "Password changed successfully",success: true});return 
    } catch (error) {
        console.log("Error in changing password: ",error);
        res.status(500).json({message: "Something went wrong while changing password",success: false});
    }
}

