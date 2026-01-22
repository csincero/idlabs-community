import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../services/prisma';
import { authMiddleware } from '../middleware/auth';
import { nftGate, tierGate } from '../middleware/nftGate';
import { logger } from '../services/logger';

export const audioRouter = Router();

// Get all audio rooms
audioRouter.get('/rooms', authMiddleware, nftGate, async (req, res) => {
  try {
    const userTier = req.user?.tier;
    const tierOrder = ['BRONZE', 'SILVER', 'GOLD', 'DIAMOND'];
    const userTierIndex = userTier ? tierOrder.indexOf(userTier) : -1;

    const accessibleTiers = tierOrder.slice(0, userTierIndex + 1);

    const rooms = await prisma.audioRoom.findMany({
      where: {
        isActive: true,
        minTier: { in: accessibleTiers as any },
      },
      include: {
        _count: {
          select: { sessions: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Get current participants count for each room
    const roomsWithParticipants = await Promise.all(
      rooms.map(async (room) => {
        const activeParticipants = await prisma.audioSession.count({
          where: {
            roomId: room.id,
            leftAt: null,
          },
        });
        return {
          ...room,
          currentParticipants: activeParticipants,
          isFull: activeParticipants >= room.maxUsers,
        };
      })
    );

    res.json(roomsWithParticipants);
  } catch (error) {
    logger.error('Error fetching audio rooms:', error);
    res.status(500).json({ error: 'Failed to fetch audio rooms' });
  }
});

// Get single room
audioRouter.get('/rooms/:id', authMiddleware, nftGate, async (req, res) => {
  try {
    const room = await prisma.audioRoom.findUnique({
      where: { id: req.params.id },
      include: {
        sessions: {
          where: { leftAt: null },
          include: {
            user: {
              select: {
                id: true,
                walletAddress: true,
                tier: true,
              },
            },
          },
        },
      },
    });

    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    // Check tier access
    const tierOrder = ['BRONZE', 'SILVER', 'GOLD', 'DIAMOND'];
    const userTierIndex = req.user?.tier ? tierOrder.indexOf(req.user.tier) : -1;
    const roomTierIndex = tierOrder.indexOf(room.minTier);

    if (userTierIndex < roomTierIndex) {
      return res.status(403).json({ error: 'Insufficient tier to access this room' });
    }

    res.json(room);
  } catch (error) {
    logger.error('Error fetching room:', error);
    res.status(500).json({ error: 'Failed to fetch room' });
  }
});

// Create audio room (Gold+ only)
const createRoomSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  minTier: z.enum(['BRONZE', 'SILVER', 'GOLD', 'DIAMOND']).optional(),
  maxUsers: z.number().min(2).max(50).optional(),
});

audioRouter.post('/rooms', authMiddleware, tierGate(['GOLD', 'DIAMOND']), async (req, res) => {
  try {
    const { name, description, minTier = 'BRONZE', maxUsers = 10 } = createRoomSchema.parse(req.body);

    const room = await prisma.audioRoom.create({
      data: {
        name,
        description,
        minTier,
        maxUsers,
      },
    });

    res.status(201).json(room);
  } catch (error) {
    logger.error('Error creating room:', error);
    res.status(500).json({ error: 'Failed to create room' });
  }
});

// Join room
audioRouter.post('/rooms/:id/join', authMiddleware, nftGate, async (req, res) => {
  try {
    const room = await prisma.audioRoom.findUnique({
      where: { id: req.params.id },
    });

    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    if (!room.isActive) {
      return res.status(400).json({ error: 'Room is not active' });
    }

    // Check tier access
    const tierOrder = ['BRONZE', 'SILVER', 'GOLD', 'DIAMOND'];
    const userTierIndex = req.user?.tier ? tierOrder.indexOf(req.user.tier) : -1;
    const roomTierIndex = tierOrder.indexOf(room.minTier);

    if (userTierIndex < roomTierIndex) {
      return res.status(403).json({ error: 'Insufficient tier to join this room' });
    }

    // Check if room is full
    const currentParticipants = await prisma.audioSession.count({
      where: {
        roomId: req.params.id,
        leftAt: null,
      },
    });

    if (currentParticipants >= room.maxUsers) {
      return res.status(400).json({ error: 'Room is full' });
    }

    // Check if already in room
    const existingSession = await prisma.audioSession.findFirst({
      where: {
        roomId: req.params.id,
        userId: req.user!.userId,
        leftAt: null,
      },
    });

    if (existingSession) {
      return res.json({ session: existingSession, message: 'Already in room' });
    }

    // Create session
    const session = await prisma.audioSession.create({
      data: {
        roomId: req.params.id,
        userId: req.user!.userId,
      },
    });

    res.status(201).json(session);
  } catch (error) {
    logger.error('Error joining room:', error);
    res.status(500).json({ error: 'Failed to join room' });
  }
});

// Leave room
audioRouter.post('/rooms/:id/leave', authMiddleware, async (req, res) => {
  try {
    const session = await prisma.audioSession.findFirst({
      where: {
        roomId: req.params.id,
        userId: req.user!.userId,
        leftAt: null,
      },
    });

    if (!session) {
      return res.status(404).json({ error: 'Not in this room' });
    }

    await prisma.audioSession.update({
      where: { id: session.id },
      data: { leftAt: new Date() },
    });

    res.json({ message: 'Left room successfully' });
  } catch (error) {
    logger.error('Error leaving room:', error);
    res.status(500).json({ error: 'Failed to leave room' });
  }
});
