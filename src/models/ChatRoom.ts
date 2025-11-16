import mongoose, { Document, Schema } from 'mongoose';

export interface IChatRoom extends Document {
  participants: mongoose.Types.ObjectId[];
  title?: string;
  isGroup: boolean;
  lastMessage?: {
    content: string;
    senderId: mongoose.Types.ObjectId;
    timestamp: Date;
  };
  createdAt: Date;
  updatedAt: Date;
}

const chatRoomSchema = new Schema<IChatRoom>({
  participants: [{
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }],
  title: {
    type: String,
    trim: true,
    maxlength: 100
  },
  isGroup: {
    type: Boolean,
    default: false
  },
  lastMessage: {
    content: {
      type: String,
      trim: true
    },
    senderId: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }
}, {
  timestamps: true
});

// Indexes
chatRoomSchema.index({ participants: 1 });
chatRoomSchema.index({ 'lastMessage.timestamp': -1 });

export const ChatRoom = mongoose.model<IChatRoom>('ChatRoom', chatRoomSchema);