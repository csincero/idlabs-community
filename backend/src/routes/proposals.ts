import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../services/prisma';
import { authMiddleware } from '../middleware/auth';
import { nftGate } from '../middleware/nftGate';
import { blockchainService } from '../services/blockchain';
import { logger } from '../services/logger';

export const proposalsRouter = Router();

// Get all proposals
proposalsRouter.get('/', async (req, res) => {
  try {
    const status = req.query.status as string;
    const category = req.query.category as string;

    const where: any = {};
    if (status) where.status = status;
    if (category) where.category = category.toUpperCase();

    const proposals = await prisma.proposal.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    res.json(proposals);
  } catch (error) {
    logger.error('Error fetching proposals:', error);
    res.status(500).json({ error: 'Failed to fetch proposals' });
  }
});

// Get single proposal
proposalsRouter.get('/:id', async (req, res) => {
  try {
    const proposal = await prisma.proposal.findUnique({
      where: { id: req.params.id },
      include: {
        votes: {
          include: {
            user: {
              select: {
                walletAddress: true,
                tier: true,
              },
            },
          },
        },
      },
    });

    if (!proposal) {
      return res.status(404).json({ error: 'Proposal not found' });
    }

    res.json(proposal);
  } catch (error) {
    logger.error('Error fetching proposal:', error);
    res.status(500).json({ error: 'Failed to fetch proposal' });
  }
});

// Create proposal (requires minimum voting power)
const createProposalSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().min(1).max(10000),
  category: z.enum(['GENERAL', 'TREASURY', 'TECHNICAL', 'COMMUNITY']),
  targets: z.array(z.string()),
  values: z.array(z.string()),
  calldatas: z.array(z.string()),
});

proposalsRouter.post('/', authMiddleware, nftGate, async (req, res) => {
  try {
    const data = createProposalSchema.parse(req.body);

    // Check voting power meets threshold
    const votingPower = await blockchainService.getVotingPower(req.user!.address);
    if (votingPower < 10) {
      return res.status(403).json({ error: 'Insufficient voting power to create proposal' });
    }

    // Note: In production, this would interact with the governance contract
    // For now, we create a local record
    const proposal = await prisma.proposal.create({
      data: {
        proposalId: `local-${Date.now()}`,
        title: data.title,
        description: data.description,
        category: data.category,
        proposer: req.user!.address,
        status: 'pending',
        startBlock: 0,
        endBlock: 0,
      },
    });

    res.status(201).json(proposal);
  } catch (error) {
    logger.error('Error creating proposal:', error);
    res.status(500).json({ error: 'Failed to create proposal' });
  }
});

// Vote on proposal
const voteSchema = z.object({
  support: z.number().min(0).max(2), // 0=against, 1=for, 2=abstain
});

proposalsRouter.post('/:id/vote', authMiddleware, nftGate, async (req, res) => {
  try {
    const { support } = voteSchema.parse(req.body);

    const proposal = await prisma.proposal.findUnique({
      where: { id: req.params.id },
    });

    if (!proposal) {
      return res.status(404).json({ error: 'Proposal not found' });
    }

    if (proposal.status !== 'active') {
      return res.status(400).json({ error: 'Proposal is not active' });
    }

    // Check if already voted
    const existingVote = await prisma.vote.findUnique({
      where: {
        proposalId_userId: {
          proposalId: req.params.id,
          userId: req.user!.userId,
        },
      },
    });

    if (existingVote) {
      return res.status(400).json({ error: 'Already voted on this proposal' });
    }

    // Get voting power
    const votingPower = await blockchainService.getVotingPower(req.user!.address);

    // Create vote
    const vote = await prisma.vote.create({
      data: {
        proposalId: req.params.id,
        userId: req.user!.userId,
        support,
        votingPower,
      },
    });

    // Update proposal vote counts
    const updateField = support === 1 ? 'votesFor' : support === 0 ? 'votesAgainst' : 'votesAbstain';
    await prisma.proposal.update({
      where: { id: req.params.id },
      data: { [updateField]: { increment: votingPower } },
    });

    res.status(201).json(vote);
  } catch (error) {
    logger.error('Error voting on proposal:', error);
    res.status(500).json({ error: 'Failed to vote' });
  }
});

// Sync proposals from blockchain
proposalsRouter.post('/sync', authMiddleware, async (req, res) => {
  try {
    // This would sync proposals from the governance contract
    // Implementation depends on your indexing strategy
    res.json({ message: 'Sync initiated' });
  } catch (error) {
    logger.error('Error syncing proposals:', error);
    res.status(500).json({ error: 'Failed to sync proposals' });
  }
});
