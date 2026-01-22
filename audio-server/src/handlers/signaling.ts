import { Server } from 'socket.io';
import { AuthenticatedSocket } from '../middleware/auth';
import { RoomManager } from '../rooms/RoomManager';
import { logger } from '../utils/logger';

export function setupSignalingHandlers(io: Server) {
  const roomManager = RoomManager.getInstance();

  io.on('connection', (socket: AuthenticatedSocket) => {
    const user = socket.user!;
    logger.info(`User connected: ${user.address} (${socket.id})`);

    // Join personal room for direct messages
    socket.join(`user:${user.userId}`);

    // Join audio room
    socket.on('audio:join', (roomId: string) => {
      const result = roomManager.joinRoom(
        roomId,
        user.userId,
        socket.id,
        user.address,
        user.tier || 'BRONZE'
      );

      if (!result.success) {
        socket.emit('audio:error', { message: result.error });
        return;
      }

      // Join socket room
      socket.join(`audio:${roomId}`);

      // Notify user of current participants
      socket.emit('audio:room-joined', {
        roomId,
        participants: result.participants,
      });

      // Notify others
      socket.to(`audio:${roomId}`).emit('audio:user-joined', {
        id: user.userId,
        address: user.address,
        tier: user.tier,
        isMuted: true,
      });

      logger.info(`User ${user.address} joined audio room ${roomId}`);
    });

    // Leave audio room
    socket.on('audio:leave', (roomId: string) => {
      handleLeaveRoom(socket, roomId, user.userId);
    });

    // WebRTC Signaling - Offer
    socket.on('audio:offer', ({ roomId, targetUserId, offer }) => {
      logger.debug(`Offer from ${user.userId} to ${targetUserId}`);
      io.to(`user:${targetUserId}`).emit('audio:offer', {
        fromUserId: user.userId,
        fromSocketId: socket.id,
        offer,
      });
    });

    // WebRTC Signaling - Answer
    socket.on('audio:answer', ({ roomId, targetUserId, answer }) => {
      logger.debug(`Answer from ${user.userId} to ${targetUserId}`);
      io.to(`user:${targetUserId}`).emit('audio:answer', {
        fromUserId: user.userId,
        fromSocketId: socket.id,
        answer,
      });
    });

    // WebRTC Signaling - ICE Candidate
    socket.on('audio:ice-candidate', ({ roomId, targetUserId, candidate }) => {
      io.to(`user:${targetUserId}`).emit('audio:ice-candidate', {
        fromUserId: user.userId,
        fromSocketId: socket.id,
        candidate,
      });
    });

    // Mute status update
    socket.on('audio:mute-status', ({ roomId, isMuted }) => {
      roomManager.updateMuteStatus(roomId, user.userId, isMuted);

      socket.to(`audio:${roomId}`).emit('audio:user-mute-status', {
        userId: user.userId,
        isMuted,
      });
    });

    // Speaking status (for UI indicators)
    socket.on('audio:speaking', ({ roomId, isSpeaking }) => {
      socket.to(`audio:${roomId}`).emit('audio:user-speaking', {
        userId: user.userId,
        isSpeaking,
      });
    });

    // Request to connect with specific user
    socket.on('audio:request-connection', ({ roomId, targetUserId }) => {
      io.to(`user:${targetUserId}`).emit('audio:connection-request', {
        fromUserId: user.userId,
        fromSocketId: socket.id,
      });
    });

    // Disconnect handler
    socket.on('disconnect', () => {
      logger.info(`User disconnected: ${user.address} (${socket.id})`);

      // Find and leave any rooms
      const roomInfo = roomManager.getParticipantBySocketId(socket.id);
      if (roomInfo) {
        handleLeaveRoom(socket, roomInfo.roomId, user.userId);
      }
    });
  });

  function handleLeaveRoom(socket: AuthenticatedSocket, roomId: string, userId: string) {
    const left = roomManager.leaveRoom(roomId, userId);

    if (left) {
      socket.leave(`audio:${roomId}`);
      socket.to(`audio:${roomId}`).emit('audio:user-left', {
        userId,
      });
      logger.info(`User ${userId} left audio room ${roomId}`);
    }
  }
}
