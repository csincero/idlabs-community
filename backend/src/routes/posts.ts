import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../services/prisma';
import { authMiddleware } from '../middleware/auth';
import { nftGate, tierGate } from '../middleware/nftGate';
import { pointsService } from '../services/points';
import { logger } from '../services/logger';

export const postsRouter = Router();

// Get all posts (filtered by user's tier)
postsRouter.get('/', authMiddleware, nftGate, async (req, res) => {
  try {
    const userTier = req.user?.tier;
    const tierOrder = ['BRONZE', 'SILVER', 'GOLD', 'DIAMOND'];
    const userTierIndex = userTier ? tierOrder.indexOf(userTier) : -1;

    const accessibleTiers = tierOrder.slice(0, userTierIndex + 1);

    const posts = await prisma.post.findMany({
      where: {
        minTier: { in: accessibleTiers as any },
      },
      include: {
        author: {
          select: {
            id: true,
            walletAddress: true,
            tier: true,
          },
        },
        _count: {
          select: { comments: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    res.json(posts);
  } catch (error) {
    logger.error('Error fetching posts:', error);
    res.status(500).json({ error: 'Failed to fetch posts' });
  }
});

// Get single post
postsRouter.get('/:id', authMiddleware, nftGate, async (req, res) => {
  try {
    const post = await prisma.post.findUnique({
      where: { id: req.params.id },
      include: {
        author: {
          select: {
            id: true,
            walletAddress: true,
            tier: true,
          },
        },
        comments: {
          include: {
            author: {
              select: {
                id: true,
                walletAddress: true,
                tier: true,
              },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // Check tier access
    const tierOrder = ['BRONZE', 'SILVER', 'GOLD', 'DIAMOND'];
    const userTierIndex = req.user?.tier ? tierOrder.indexOf(req.user.tier) : -1;
    const postTierIndex = tierOrder.indexOf(post.minTier);

    if (userTierIndex < postTierIndex) {
      return res.status(403).json({ error: 'Insufficient tier to view this post' });
    }

    res.json(post);
  } catch (error) {
    logger.error('Error fetching post:', error);
    res.status(500).json({ error: 'Failed to fetch post' });
  }
});

// Create post
const createPostSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().min(1).max(10000),
  minTier: z.enum(['BRONZE', 'SILVER', 'GOLD', 'DIAMOND']).optional(),
});

postsRouter.post('/', authMiddleware, nftGate, async (req, res) => {
  try {
    const { title, content, minTier = 'BRONZE' } = createPostSchema.parse(req.body);

    // User can only create posts up to their tier level
    const tierOrder = ['BRONZE', 'SILVER', 'GOLD', 'DIAMOND'];
    const userTierIndex = req.user?.tier ? tierOrder.indexOf(req.user.tier) : -1;
    const postTierIndex = tierOrder.indexOf(minTier);

    if (userTierIndex < postTierIndex) {
      return res.status(403).json({ error: 'Cannot create post with higher tier requirement' });
    }

    const post = await prisma.post.create({
      data: {
        title,
        content,
        minTier,
        authorId: req.user!.userId,
      },
      include: {
        author: {
          select: {
            id: true,
            walletAddress: true,
            tier: true,
          },
        },
      },
    });

    // Award points for creating a post
    await pointsService.addPoints(req.user!.userId, 10, 'Created a post');

    res.status(201).json(post);
  } catch (error) {
    logger.error('Error creating post:', error);
    res.status(500).json({ error: 'Failed to create post' });
  }
});

// Add comment
const commentSchema = z.object({
  content: z.string().min(1).max(2000),
});

postsRouter.post('/:id/comments', authMiddleware, nftGate, async (req, res) => {
  try {
    const { content } = commentSchema.parse(req.body);

    const post = await prisma.post.findUnique({
      where: { id: req.params.id },
    });

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // Check tier access
    const tierOrder = ['BRONZE', 'SILVER', 'GOLD', 'DIAMOND'];
    const userTierIndex = req.user?.tier ? tierOrder.indexOf(req.user.tier) : -1;
    const postTierIndex = tierOrder.indexOf(post.minTier);

    if (userTierIndex < postTierIndex) {
      return res.status(403).json({ error: 'Insufficient tier to comment' });
    }

    const comment = await prisma.comment.create({
      data: {
        content,
        postId: req.params.id,
        authorId: req.user!.userId,
      },
      include: {
        author: {
          select: {
            id: true,
            walletAddress: true,
            tier: true,
          },
        },
      },
    });

    // Award points for commenting
    await pointsService.addPoints(req.user!.userId, 5, 'Added a comment');

    res.status(201).json(comment);
  } catch (error) {
    logger.error('Error creating comment:', error);
    res.status(500).json({ error: 'Failed to create comment' });
  }
});

// Like post
postsRouter.post('/:id/like', authMiddleware, nftGate, async (req, res) => {
  try {
    const post = await prisma.post.update({
      where: { id: req.params.id },
      data: { likes: { increment: 1 } },
    });

    res.json({ likes: post.likes });
  } catch (error) {
    logger.error('Error liking post:', error);
    res.status(500).json({ error: 'Failed to like post' });
  }
});
