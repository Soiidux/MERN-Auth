import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role : {
        type : String,
        enum : ["user","admin"],
        default : "user"
    },
    verificationToken: { type: String, default: ''},
    verificationOTP: {type: String, default: ''},
    verificationTokenExpiresAt: { type: Date, default: 0},
    verificationOTPExpiresAt: { type: Date, default: 0},
    verificationOTPLastSentAt: {type: Date, default:0},
    isVerified: { type: Boolean, default: false },
    resetPasswordToken: { type: String, default: ''},
    resetPasswordOTP: {type: String, default: ''},
    resetPasswordTokenExpiresAt: { type: Date, default: 0},
    resetPasswordOTPExpiresAt: { type: Date, default: 0},
},{timestamps: true});

const salt = await bcrypt.genSalt(10);
userSchema.pre('save', async function(next){
    if(!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, salt);
    next();
})
userSchema.pre('save', async function(next){
    if(this.isModified('verificationOTP') && this.verificationOTP){
        this.verificationOTP = await bcrypt.hash(this.verificationOTP, salt);
        return next();
    }
    next();
})
userSchema.pre('save', async function(next){
    if(this.isModified('resetPasswordOTP') && this.resetPasswordOTP){
        this.resetPasswordOTP = await bcrypt.hash(this.resetPasswordOTP, salt);
        return next();
    } 
    
    next();
})

const User = mongoose.models.User || mongoose.model('User', userSchema);
export default User;