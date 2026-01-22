import { logger } from '../utils/logger';

export interface RoomParticipant {
  id: string;
  socketId: string;
  address: string;
  tier: string;
  isMuted: boolean;
  joinedAt: Date;
}

export interface Room {
  id: string;
  name: string;
  minTier: string;
  maxUsers: number;
  participants: Map<string, RoomParticipant>;
  createdAt: Date;
}

export class RoomManager {
  private static instance: RoomManager;
  private rooms: Map<string, Room> = new Map();

  private constructor() {}

  static getInstance(): RoomManager {
    if (!RoomManager.instance) {
      RoomManager.instance = new RoomManager();
    }
    return RoomManager.instance;
  }

  createRoom(id: string, name: string, minTier: string = 'BRONZE', maxUsers: number = 10): Room {
    const room: Room = {
      id,
      name,
      minTier,
      maxUsers,
      participants: new Map(),
      createdAt: new Date(),
    };
    this.rooms.set(id, room);
    logger.info(`Room created: ${id}`);
    return room;
  }

  getRoom(id: string): Room | undefined {
    return this.rooms.get(id);
  }

  getOrCreateRoom(id: string, name?: string): Room {
    let room = this.rooms.get(id);
    if (!room) {
      room = this.createRoom(id, name || `Room ${id}`);
    }
    return room;
  }

  deleteRoom(id: string): boolean {
    const deleted = this.rooms.delete(id);
    if (deleted) {
      logger.info(`Room deleted: ${id}`);
    }
    return deleted;
  }

  joinRoom(
    roomId: string,
    userId: string,
    socketId: string,
    address: string,
    tier: string
  ): { success: boolean; error?: string; participants?: RoomParticipant[] } {
    const room = this.rooms.get(roomId);
    if (!room) {
      return { success: false, error: 'Room not found' };
    }

    // Check tier access
    const tierOrder = ['BRONZE', 'SILVER', 'GOLD', 'DIAMOND'];
    const userTierIndex = tierOrder.indexOf(tier);
    const roomTierIndex = tierOrder.indexOf(room.minTier);

    if (userTierIndex < roomTierIndex) {
      return { success: false, error: 'Insufficient tier' };
    }

    // Check capacity
    if (room.participants.size >= room.maxUsers) {
      return { success: false, error: 'Room is full' };
    }

    // Check if already in room
    if (room.participants.has(userId)) {
      // Update socket ID
      const participant = room.participants.get(userId)!;
      participant.socketId = socketId;
      return { success: true, participants: Array.from(room.participants.values()) };
    }

    // Add participant
    const participant: RoomParticipant = {
      id: userId,
      socketId,
      address,
      tier,
      isMuted: true,
      joinedAt: new Date(),
    };

    room.participants.set(userId, participant);
    logger.info(`User ${address} joined room ${roomId}`);

    return { success: true, participants: Array.from(room.participants.values()) };
  }

  leaveRoom(roomId: string, userId: string): boolean {
    const room = this.rooms.get(roomId);
    if (!room) return false;

    const deleted = room.participants.delete(userId);

    // Delete room if empty
    if (room.participants.size === 0) {
      this.deleteRoom(roomId);
    }

    if (deleted) {
      logger.info(`User ${userId} left room ${roomId}`);
    }

    return deleted;
  }

  updateMuteStatus(roomId: string, userId: string, isMuted: boolean): boolean {
    const room = this.rooms.get(roomId);
    if (!room) return false;

    const participant = room.participants.get(userId);
    if (!participant) return false;

    participant.isMuted = isMuted;
    return true;
  }

  getParticipants(roomId: string): RoomParticipant[] {
    const room = this.rooms.get(roomId);
    if (!room) return [];
    return Array.from(room.participants.values());
  }

  getParticipantBySocketId(socketId: string): { roomId: string; participant: RoomParticipant } | null {
    for (const [roomId, room] of this.rooms) {
      for (const participant of room.participants.values()) {
        if (participant.socketId === socketId) {
          return { roomId, participant };
        }
      }
    }
    return null;
  }

  getRoomCount(): number {
    return this.rooms.size;
  }

  getAllRooms(): Array<{ id: string; name: string; participants: number; maxUsers: number }> {
    return Array.from(this.rooms.values()).map((room) => ({
      id: room.id,
      name: room.name,
      participants: room.participants.size,
      maxUsers: room.maxUsers,
    }));
  }
}
