import { Router } from 'express';
import { SiweMessage } from 'siwe';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../services/prisma';
import { blockchainService } from '../services/blockchain';
import { logger } from '../services/logger';

export const authRouter = Router();

// Get nonce for SIWE
authRouter.get('/nonce/:address', async (req, res) => {
  try {
    const { address } = req.params;

    let user = await prisma.user.findUnique({
      where: { walletAddress: address.toLowerCase() },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          walletAddress: address.toLowerCase(),
        },
      });
    }

    res.json({ nonce: user.nonce });
  } catch (error) {
    logger.error('Error getting nonce:', error);
    res.status(500).json({ error: 'Failed to get nonce' });
  }
});

// Verify SIWE signature
const verifySchema = z.object({
  message: z.string(),
  signature: z.string(),
});

authRouter.post('/verify', async (req, res) => {
  try {
    const { message, signature } = verifySchema.parse(req.body);

    const siweMessage = new SiweMessage(message);
    const { data: fields } = await siweMessage.verify({ signature });

    const user = await prisma.user.findUnique({
      where: { walletAddress: fields.address.toLowerCase() },
    });

    if (!user || user.nonce !== fields.nonce) {
      return res.status(401).json({ error: 'Invalid nonce' });
    }

    // Update nonce for next login
    await prisma.user.update({
      where: { id: user.id },
      data: { nonce: crypto.randomUUID() },
    });

    // Check NFT ownership
    const nftData = await blockchainService.getNFTData(fields.address);

    if (nftData) {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          tokenId: nftData.tokenId,
          tier: nftData.tier,
          points: nftData.points,
        },
      });
    }

    // Generate JWT
    const token = jwt.sign(
      {
        userId: user.id,
        address: fields.address.toLowerCase(),
        tokenId: nftData?.tokenId,
        tier: nftData?.tier,
      },
      process.env.JWT_SECRET!,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        address: fields.address,
        tokenId: nftData?.tokenId,
        tier: nftData?.tier,
        points: nftData?.points || 0,
      },
    });
  } catch (error) {
    logger.error('Error verifying signature:', error);
    res.status(401).json({ error: 'Invalid signature' });
  }
});

// Refresh token
authRouter.post('/refresh', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;

    // Refresh NFT data
    const nftData = await blockchainService.getNFTData(decoded.address);

    if (nftData) {
      await prisma.user.update({
        where: { id: decoded.userId },
        data: {
          tokenId: nftData.tokenId,
          tier: nftData.tier,
          points: nftData.points,
        },
      });
    }

    // Generate new token
    const newToken = jwt.sign(
      {
        userId: decoded.userId,
        address: decoded.address,
        tokenId: nftData?.tokenId,
        tier: nftData?.tier,
      },
      process.env.JWT_SECRET!,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      token: newToken,
      user: {
        id: decoded.userId,
        address: decoded.address,
        tokenId: nftData?.tokenId,
        tier: nftData?.tier,
        points: nftData?.points || 0,
      },
    });
  } catch (error) {
    logger.error('Error refreshing token:', error);
    res.status(401).json({ error: 'Invalid token' });
  }
});
