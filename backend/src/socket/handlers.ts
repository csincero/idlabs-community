import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { prisma } from '../services/prisma';
import { logger } from '../services/logger';
import { AuthUser } from '../middleware/auth';

interface AuthenticatedSocket extends Socket {
  user?: AuthUser;
}

export function setupSocketHandlers(io: Server) {
  // Authentication middleware
  io.use((socket: AuthenticatedSocket, next) => {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error('Authentication required'));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as AuthUser;
      socket.user = decoded;
      next();
    } catch (error) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    logger.info(`User connected: ${socket.user?.address}`);

    // Join user's personal room
    if (socket.user) {
      socket.join(`user:${socket.user.userId}`);
    }

    // Audio room handlers
    socket.on('audio:join', async (roomId: string) => {
      try {
        if (!socket.user) return;

        // Verify room exists and user has access
        const room = await prisma.audioRoom.findUnique({
          where: { id: roomId },
        });

        if (!room || !room.isActive) {
          socket.emit('audio:error', { message: 'Room not found' });
          return;
        }

        // Join the socket room
        socket.join(`audio:${roomId}`);

        // Notify others in the room
        socket.to(`audio:${roomId}`).emit('audio:user-joined', {
          userId: socket.user.userId,
          address: socket.user.address,
          tier: socket.user.tier,
        });

        logger.info(`User ${socket.user.address} joined audio room ${roomId}`);
      } catch (error) {
        logger.error('Error joining audio room:', error);
        socket.emit('audio:error', { message: 'Failed to join room' });
      }
    });

    socket.on('audio:leave', async (roomId: string) => {
      try {
        if (!socket.user) return;

        socket.leave(`audio:${roomId}`);

        socket.to(`audio:${roomId}`).emit('audio:user-left', {
          userId: socket.user.userId,
        });

        logger.info(`User ${socket.user.address} left audio room ${roomId}`);
      } catch (error) {
        logger.error('Error leaving audio room:', error);
      }
    });

    // WebRTC signaling
    socket.on('audio:offer', ({ roomId, targetUserId, offer }) => {
      io.to(`user:${targetUserId}`).emit('audio:offer', {
        fromUserId: socket.user?.userId,
        offer,
      });
    });

    socket.on('audio:answer', ({ roomId, targetUserId, answer }) => {
      io.to(`user:${targetUserId}`).emit('audio:answer', {
        fromUserId: socket.user?.userId,
        answer,
      });
    });

    socket.on('audio:ice-candidate', ({ roomId, targetUserId, candidate }) => {
      io.to(`user:${targetUserId}`).emit('audio:ice-candidate', {
        fromUserId: socket.user?.userId,
        candidate,
      });
    });

    // Mute/unmute status
    socket.on('audio:mute-status', ({ roomId, isMuted }) => {
      socket.to(`audio:${roomId}`).emit('audio:user-mute-status', {
        userId: socket.user?.userId,
        isMuted,
      });
    });

    // Real-time notifications
    socket.on('notification:subscribe', () => {
      if (socket.user) {
        socket.join(`notifications:${socket.user.userId}`);
      }
    });

    // Disconnect handler
    socket.on('disconnect', async () => {
      logger.info(`User disconnected: ${socket.user?.address}`);

      // Update any active audio sessions
      if (socket.user) {
        await prisma.audioSession.updateMany({
          where: {
            userId: socket.user.userId,
            leftAt: null,
          },
          data: {
            leftAt: new Date(),
          },
        });
      }
    });
  });
}

// Helper to send notification to user
export function sendNotification(
  io: Server,
  userId: string,
  notification: {
    type: string;
    title: string;
    message: string;
    data?: any;
  }
) {
  io.to(`notifications:${userId}`).emit('notification', notification);
}
