import express from 'express';
import { registerUser, sendVerificationOTP, verifyVerificationOTP, login, logout, sendResetPasswordOTP, verifyResetPasswordOTP, changePassword } from '../controllers/authControllers.js';
import { getUserData } from '../controllers/userControllers.js';
import { isLoggedIn } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', registerUser);
router.get('/verify/:token', sendVerificationOTP );
router.post('/verify/:token', verifyVerificationOTP);
router.post('/login', login);
router.get('/logout', isLoggedIn, logout);
router.post('/reset-password', sendResetPasswordOTP);
router.post('/reset-password/:token', verifyResetPasswordOTP);
router.post('/change-password', changePassword);
router.get('/profile', isLoggedIn, getUserData);


export default router;