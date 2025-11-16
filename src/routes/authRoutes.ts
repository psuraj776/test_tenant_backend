import { Router } from 'express';
import { authController } from '../controllers/authController';
import { authMiddleware } from '../middleware/auth';
import { validatePhoneNumber, validateOTP } from '../middleware/validation';

const router = Router();

// Send OTP
router.post('/send-otp', validatePhoneNumber, authController.sendOTP);

// Verify OTP and login
router.post('/verify-otp', validateOTP, authController.verifyOTP);

// Verify JWT token
router.get('/verify-token', authMiddleware, authController.verifyToken);

// Refresh token
router.post('/refresh-token', authMiddleware, authController.refreshToken);

export default router;