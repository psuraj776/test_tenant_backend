import twilio from 'twilio';
import crypto from 'crypto';
import { OTPVerification } from '../models/OTPVerification';

class SMSService {
  private client: twilio.Twilio;

  constructor() {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    
    if (!accountSid || !authToken) {
      console.warn('⚠️ Twilio credentials not configured. SMS will be simulated.');
      this.client = null as any;
    } else {
      this.client = twilio(accountSid, authToken);
    }
  }

  // Generate 6-digit OTP
  private generateOTP(): string {
    return crypto.randomInt(100000, 999999).toString();
  }

  // Send OTP via SMS
  async sendOTP(phoneNumber: string): Promise<string> {
    try {
      // Clean up old OTP attempts for this phone number
      await OTPVerification.deleteMany({ phoneNumber, isUsed: false });

      // Generate new OTP
      const otp = this.generateOTP();
      
      // Save OTP to database
      const otpRecord = new OTPVerification({
        phoneNumber,
        otp,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
        attempts: 0,
        isUsed: false
      });
      
      await otpRecord.save();

      // Send SMS (if Twilio is configured)
      if (this.client && process.env.TWILIO_PHONE_NUMBER) {
        await this.client.messages.create({
          body: `Your Tenant Community verification code is: ${otp}. Valid for 10 minutes.`,
          from: process.env.TWILIO_PHONE_NUMBER,
          to: phoneNumber
        });
        console.log(`📱 SMS sent to ${phoneNumber}`);
      } else {
        // For development - log OTP to console
        console.log(`🔐 OTP for ${phoneNumber}: ${otp} (Development mode)`);
      }

      return otp; // Return OTP for development/testing purposes
    } catch (error) {
      console.error('SMS sending error:', error);
      throw new Error('Failed to send SMS');
    }
  }

  // Verify OTP
  async verifyOTP(phoneNumber: string, otp: string): Promise<boolean> {
    try {
      const otpRecord = await OTPVerification.findOne({
        phoneNumber,
        otp,
        isUsed: false,
        expiresAt: { $gt: new Date() }
      });

      if (!otpRecord) {
        // Increment attempts for existing records
        await OTPVerification.updateMany(
          { phoneNumber, isUsed: false },
          { $inc: { attempts: 1 } }
        );
        return false;
      }

      // Mark OTP as used
      otpRecord.isUsed = true;
      await otpRecord.save();

      return true;
    } catch (error) {
      console.error('OTP verification error:', error);
      return false;
    }
  }

  // Check if phone number has too many failed attempts
  async checkAttempts(phoneNumber: string): Promise<boolean> {
    try {
      const recentAttempts = await OTPVerification.countDocuments({
        phoneNumber,
        attempts: { $gte: 3 },
        createdAt: { $gt: new Date(Date.now() - 60 * 60 * 1000) } // Last hour
      });

      return recentAttempts < 3; // Allow if less than 3 failed attempts in last hour
    } catch (error) {
      console.error('Attempts check error:', error);
      return false;
    }
  }
}

export const smsService = new SMSService();