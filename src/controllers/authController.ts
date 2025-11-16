import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import jwt, { SignOptions } from 'jsonwebtoken';
import { authService } from '../services/authService';
import { AuthRequest } from '../middleware/auth';

export class AuthController {
  
  // Send OTP to phone number
  async sendOTP(req: Request, res: Response) {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { phoneNumber } = req.body;

      await authService.sendOTP(phoneNumber);

      res.status(200).json({
        success: true,
        message: 'OTP sent successfully'
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to send OTP'
      });
    }
  }

  // Verify OTP and login/register
  async verifyOTP(req: Request, res: Response) {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { phoneNumber, otp } = req.body;

      const result = await authService.verifyOTPAndLogin(phoneNumber, otp);

      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: result
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'OTP verification failed'
      });
    }
  }

  // Verify JWT token
  async verifyToken(req: AuthRequest, res: Response) {
    try {
      const user = await authService.getProfile(req.user!.userId);

      res.status(200).json({
        success: true,
        message: 'Token is valid',
        data: { user }
      });
    } catch (error: any) {
      res.status(401).json({
        success: false,
        message: error.message || 'Invalid token'
      });
    }
  }

  // Refresh token
  async refreshToken(req: AuthRequest, res: Response) {
    try {
      const user = await authService.getProfile(req.user!.userId);
      
      // Generate new token (you might want to implement refresh token logic)
      const secret = process.env.JWT_SECRET;
      if (!secret) {
        throw new Error('JWT_SECRET not configured');
      }
      
      // @ts-ignore - JWT types issue
      const newToken = jwt.sign({ userId: req.user!.userId }, secret, { expiresIn: '7d' });

      res.status(200).json({
        success: true,
        message: 'Token refreshed',
        data: { user, token: newToken }
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Token refresh failed'
      });
    }
  }
}

export const authController = new AuthController();