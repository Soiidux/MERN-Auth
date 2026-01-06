import User from "../models/userModel.js";

export const getUserData = async(req,res) => {
    try {
        const user = User.findById(req.user.id).select('-password');
        if(!user){
                return res.status(400).json({
                    success: false,
                    message: "User not found"
                })
            }
        res.status(200).json({
            success: true,
            message: "Reached at profile"
        })
    } catch (error) {
        console.log("Error in getting user data: ",error);
        res.status(500).json({
            success: false,
            message: "Something went wrong"
        })
    }

}