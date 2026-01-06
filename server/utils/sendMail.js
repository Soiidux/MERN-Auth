import nodemailer from 'nodemailer';
import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();


const sendMail = async (task, user)=>{
    try {
        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: process.env.SMTP_PORT,
            secure: false,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            },
        });
        let mailOptions = {
                from: `'MERN Auth' <${process.env.SMTP_SENDER}>`,
                to: user.email,
                subject: '',
                text: ''
            };

        if(task === 'sendFirstMail'){
            mailOptions.subject = 'Email Verification for MERN Auth';
            mailOptions.text = `Welcome to MERN Auth, please click on the following link to verify your email: ${process.env.BASE_URL}/verify/${user.verificationToken}`
            await transporter.sendMail(mailOptions);
            console.log('Verification email sent');
        }
        else if(task==="sendVerificationOTP"){
            const OTP = crypto.randomInt(100000, 999999).toString();
            user.verificationOTP = OTP;
            user.verificationOTPLastSentAt = Date.now();
            user.verificationOTPExpiresAt = Date.now() + 10*60*1000;
            await user.save();
            mailOptions.subject = 'OTP for verification';
            mailOptions.text = `Please use the following OTP to verify your email: ${OTP}`
            await transporter.sendMail(mailOptions);
            console.log('Verification OTP email sent');
        }
        else if(task==="sendResetPasswordOTP"){
            const OTP = crypto.randomInt(100000, 999999).toString();
            user.resetPasswordOTP = OTP;
            user.resetPasswordOTPExpiresAt = Date.now() + 10*60*1000;
            await user.save();
            mailOptions.subject = 'OTP for password reset';
            mailOptions.text = `Go to the following link to reset your password:${process.env.BASE_URL}/resetPassword/${user.resetPasswordToken}\nYour OTP to reset your password is: ${OTP}\nPlease ignore this email if you did not request for password reset.`
            await transporter.sendMail(mailOptions);
            console.log('Reset Password email sent');
        }
        
    } catch (error) {
        console.log(`Failed to send mail: ${error}`);
    }
}


export default sendMail;