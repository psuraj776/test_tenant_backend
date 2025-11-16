import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { ChatMessage } from '../models/ChatMessage';
import { ChatRoom } from '../models/ChatRoom';

interface AuthenticatedSocket extends Socket {
  userId?: string;
}

export const initializeSocketHandlers = (io: Server) => {
  
  // Authentication middleware for Socket.IO
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication error'));
      }

      if (!process.env.JWT_SECRET) {
        return next(new Error('JWT_SECRET not configured'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET) as any;
      socket.userId = decoded.userId;
      
      console.log(`🔌 User ${socket.userId} connected`);
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    console.log(`📱 Socket connected: ${socket.id} (User: ${socket.userId})`);

    // Join user to their personal room for notifications
    if (socket.userId) {
      socket.join(`user:${socket.userId}`);
    }

    // Join chat room
    socket.on('joinRoom', async (roomId: string) => {
      try {
        // Verify user is participant in this room
        const room = await ChatRoom.findOne({
          _id: roomId,
          participants: socket.userId
        });

        if (room) {
          socket.join(roomId);
          console.log(`👥 User ${socket.userId} joined room ${roomId}`);
        }
      } catch (error) {
        console.error('Error joining room:', error);
      }
    });

    // Leave chat room
    socket.on('leaveRoom', (roomId: string) => {
      socket.leave(roomId);
      console.log(`👋 User ${socket.userId} left room ${roomId}`);
    });

    // Send message
    socket.on('sendMessage', async (data: { roomId: string; content: string; messageType?: string }) => {
      try {
        const { roomId, content, messageType = 'text' } = data;

        // Verify user is participant in this room
        const room = await ChatRoom.findOne({
          _id: roomId,
          participants: socket.userId
        });

        if (!room) {
          socket.emit('error', { message: 'Not authorized to send message to this room' });
          return;
        }

        // Create message
        const message = new ChatMessage({
          roomId,
          senderId: socket.userId,
          content,
          messageType,
          isRead: false
        });

        await message.save();

        // Update room's last message
        room.lastMessage = {
          content,
          senderId: socket.userId as any,
          timestamp: new Date()
        };
        await room.save();

        // Populate sender info
        await message.populate('senderId', 'name phoneNumber profilePicture');

        // Emit to all participants in the room
        io.to(roomId).emit('messageReceived', {
          _id: message._id,
          roomId: message.roomId,
          senderId: message.senderId,
          content: message.content,
          messageType: message.messageType,
          isRead: message.isRead,
          createdAt: message.createdAt
        });

        console.log(`💬 Message sent in room ${roomId} by user ${socket.userId}`);
      } catch (error) {
        console.error('Error sending message:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Mark messages as read
    socket.on('markAsRead', async (data: { roomId: string; messageIds: string[] }) => {
      try {
        const { roomId, messageIds } = data;

        await ChatMessage.updateMany(
          {
            _id: { $in: messageIds },
            roomId,
            senderId: { $ne: socket.userId }
          },
          { isRead: true }
        );

        // Notify other participants
        socket.to(roomId).emit('messagesRead', { messageIds, readBy: socket.userId });
      } catch (error) {
        console.error('Error marking messages as read:', error);
      }
    });

    // Map pin events
    socket.on('pinAdded', (pinData) => {
      // Broadcast new pin to all connected users in the area
      socket.broadcast.emit('pinAdded', pinData);
    });

    socket.on('pinUpdated', (pinData) => {
      // Broadcast pin update to all connected users
      socket.broadcast.emit('pinUpdated', pinData);
    });

    socket.on('pinRemoved', (pinId) => {
      // Broadcast pin removal to all connected users
      socket.broadcast.emit('pinRemoved', pinId);
    });

    // User status events
    socket.on('userOnline', () => {
      socket.broadcast.emit('userOnline', socket.userId);
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`🔌 Socket disconnected: ${socket.id} (User: ${socket.userId})`);
      socket.broadcast.emit('userOffline', socket.userId);
    });

    // Error handling
    socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
  });

  console.log('🚀 Socket.IO handlers initialized');
};