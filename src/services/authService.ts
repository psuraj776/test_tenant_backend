import jwt, { SignOptions } from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { User, IUser } from '../models/User';
import { smsService } from './smsService';

class AuthService {
  
  // Generate JWT token
  private generateToken(userId: string): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT_SECRET not configured');
    }
    
    // @ts-ignore - JWT types issue
    return jwt.sign({ userId }, secret, { expiresIn: '7d' });
  }

  // Send OTP for phone verification
  async sendOTP(phoneNumber: string): Promise<void> {
    // Check rate limiting
    const canSend = await smsService.checkAttempts(phoneNumber);
    if (!canSend) {
      throw new Error('Too many attempts. Please try again later.');
    }

    // Send OTP
    await smsService.sendOTP(phoneNumber);
  }

  // Verify OTP and login/register user
  async verifyOTPAndLogin(phoneNumber: string, otp: string): Promise<{ user: any; token: string }> {
    // Verify OTP
    const isValidOTP = await smsService.verifyOTP(phoneNumber, otp);
    if (!isValidOTP) {
      throw new Error('Invalid or expired OTP');
    }

    // Find or create user
    let user = await User.findOne({ phoneNumber });
    
    if (!user) {
      // Create new user
      user = new User({
        phoneNumber,
        isVerified: true
      });
      await user.save();
    } else {
      // Update verification status
      user.isVerified = true;
      await user.save();
    }

    // Generate token
    const token = this.generateToken((user as IUser)._id!.toString());

    return {
      user: {
        id: user._id,
        phoneNumber: user.phoneNumber,
        name: user.name,
        email: user.email,
        profilePicture: user.profilePicture,
        isVerified: user.isVerified,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      },
      token
    };
  }

  // Update user profile
  async updateProfile(userId: string, updateData: { name?: string; email?: string; profilePicture?: string }) {
    const user = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, runValidators: true }
    );

    if (!user) {
      throw new Error('User not found');
    }

    return {
      id: user._id,
      phoneNumber: user.phoneNumber,
      name: user.name,
      email: user.email,
      profilePicture: user.profilePicture,
      isVerified: user.isVerified,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  }

  // Get user profile
  async getProfile(userId: string) {
    const user = await User.findById(userId);
    
    if (!user) {
      throw new Error('User not found');
    }

    return {
      id: user._id,
      phoneNumber: user.phoneNumber,
      name: user.name,
      email: user.email,
      profilePicture: user.profilePicture,
      isVerified: user.isVerified,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  }

  // Verify JWT token
  async verifyToken(token: string): Promise<{ userId: string }> {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
      return { userId: decoded.userId };
    } catch (error) {
      throw new Error('Invalid token');
    }
  }
}

export const authService = new AuthService();