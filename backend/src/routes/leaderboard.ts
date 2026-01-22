import { Router } from 'express';
import { prisma } from '../services/prisma';
import { logger } from '../services/logger';

export const leaderboardRouter = Router();

// Get leaderboard (public)
leaderboardRouter.get('/', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit as string) || 100, 100);
    const offset = parseInt(req.query.offset as string) || 0;

    const users = await prisma.user.findMany({
      where: {
        tokenId: { not: null },
      },
      select: {
        id: true,
        walletAddress: true,
        tier: true,
        points: true,
        createdAt: true,
      },
      orderBy: { points: 'desc' },
      take: limit,
      skip: offset,
    });

    const total = await prisma.user.count({
      where: { tokenId: { not: null } },
    });

    // Add rank to each user
    const rankedUsers = users.map((user, index) => ({
      ...user,
      rank: offset + index + 1,
      walletAddress: `${user.walletAddress.slice(0, 6)}...${user.walletAddress.slice(-4)}`,
    }));

    res.json({
      users: rankedUsers,
      total,
      hasMore: offset + users.length < total,
    });
  } catch (error) {
    logger.error('Error fetching leaderboard:', error);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

// Get leaderboard by tier
leaderboardRouter.get('/tier/:tier', async (req, res) => {
  try {
    const { tier } = req.params;
    const validTiers = ['BRONZE', 'SILVER', 'GOLD', 'DIAMOND'];

    if (!validTiers.includes(tier.toUpperCase())) {
      return res.status(400).json({ error: 'Invalid tier' });
    }

    const limit = Math.min(parseInt(req.query.limit as string) || 50, 100);

    const users = await prisma.user.findMany({
      where: {
        tier: tier.toUpperCase() as any,
      },
      select: {
        id: true,
        walletAddress: true,
        tier: true,
        points: true,
      },
      orderBy: { points: 'desc' },
      take: limit,
    });

    const rankedUsers = users.map((user, index) => ({
      ...user,
      rank: index + 1,
      walletAddress: `${user.walletAddress.slice(0, 6)}...${user.walletAddress.slice(-4)}`,
    }));

    res.json(rankedUsers);
  } catch (error) {
    logger.error('Error fetching tier leaderboard:', error);
    res.status(500).json({ error: 'Failed to fetch tier leaderboard' });
  }
});

// Get user rank
leaderboardRouter.get('/rank/:address', async (req, res) => {
  try {
    const { address } = req.params;

    const user = await prisma.user.findUnique({
      where: { walletAddress: address.toLowerCase() },
      select: {
        id: true,
        walletAddress: true,
        tier: true,
        points: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Count users with more points
    const rank = await prisma.user.count({
      where: {
        tokenId: { not: null },
        points: { gt: user.points },
      },
    }) + 1;

    res.json({
      ...user,
      rank,
      walletAddress: `${user.walletAddress.slice(0, 6)}...${user.walletAddress.slice(-4)}`,
    });
  } catch (error) {
    logger.error('Error fetching user rank:', error);
    res.status(500).json({ error: 'Failed to fetch user rank' });
  }
});

// Get points history
leaderboardRouter.get('/history/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const limit = Math.min(parseInt(req.query.limit as string) || 50, 100);

    const history = await prisma.pointsHistory.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    res.json(history);
  } catch (error) {
    logger.error('Error fetching points history:', error);
    res.status(500).json({ error: 'Failed to fetch points history' });
  }
});
