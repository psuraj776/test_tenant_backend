import { Request } from 'express';

export interface User {
  _id?: string;
  phoneNumber: string;
  isVerified: boolean;
  name?: string;
  email?: string;
  profilePicture?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface MapPin {
  _id?: string;
  userId: string;
  latitude: number;
  longitude: number;
  type: 'flat' | 'flatmate' | 'review' | 'sell';
  title: string;
  description: string;
  address?: string;
  ageInDays: number;
  images?: string[];
  contactInfo?: {
    phone?: string;
    email?: string;
  };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ChatRoom {
  _id?: string;
  participants: string[];
  title?: string;
  isGroup: boolean;
  lastMessage?: {
    content: string;
    senderId: string;
    timestamp: Date;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface ChatMessage {
  _id?: string;
  roomId: string;
  senderId: string;
  content: string;
  messageType: 'text' | 'image' | 'file';
  fileUrl?: string;
  isRead: boolean;
  createdAt: Date;
}

export interface OTPVerification {
  _id?: string;
  phoneNumber: string;
  otp: string;
  expiresAt: Date;
  attempts: number;
  isUsed: boolean;
  createdAt: Date;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    phoneNumber: string;
  };
}

// Socket event types
export interface SocketEvents {
  // Chat events
  joinRoom: (roomId: string) => void;
  leaveRoom: (roomId: string) => void;
  sendMessage: (data: { roomId: string; content: string; messageType: string }) => void;
  messageReceived: (message: ChatMessage) => void;
  
  // Map events
  pinAdded: (pin: MapPin) => void;
  pinUpdated: (pin: MapPin) => void;
  pinRemoved: (pinId: string) => void;
  
  // User events
  userOnline: (userId: string) => void;
  userOffline: (userId: string) => void;
}