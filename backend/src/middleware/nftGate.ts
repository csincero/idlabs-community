import { Request, Response, NextFunction } from 'express';
import { blockchainService } from '../services/blockchain';
import { logger } from '../services/logger';

// Middleware to require NFT ownership
export const nftGate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    // Check if user has NFT
    const hasNFT = await blockchainService.hasNFT(req.user.address);

    if (!hasNFT) {
      return res.status(403).json({
        error: 'NFT membership required',
        message: 'You need to own an NFT membership to access this feature',
      });
    }

    next();
  } catch (error) {
    logger.error('NFT gate error:', error);
    res.status(500).json({ error: 'Failed to verify NFT ownership' });
  }
};

// Middleware to require specific tier(s)
export const tierGate = (allowedTiers: string[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      if (!req.user.tier) {
        return res.status(403).json({
          error: 'NFT membership required',
          message: 'You need to own an NFT membership to access this feature',
        });
      }

      if (!allowedTiers.includes(req.user.tier)) {
        return res.status(403).json({
          error: 'Insufficient tier',
          message: `This feature requires ${allowedTiers.join(' or ')} tier`,
          requiredTiers: allowedTiers,
          currentTier: req.user.tier,
        });
      }

      next();
    } catch (error) {
      logger.error('Tier gate error:', error);
      res.status(500).json({ error: 'Failed to verify tier' });
    }
  };
};

// Middleware to require minimum tier
export const minTierGate = (minTier: string) => {
  const tierOrder = ['BRONZE', 'SILVER', 'GOLD', 'DIAMOND'];
  const minTierIndex = tierOrder.indexOf(minTier);

  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      if (!req.user.tier) {
        return res.status(403).json({
          error: 'NFT membership required',
          message: 'You need to own an NFT membership to access this feature',
        });
      }

      const userTierIndex = tierOrder.indexOf(req.user.tier);

      if (userTierIndex < minTierIndex) {
        return res.status(403).json({
          error: 'Insufficient tier',
          message: `This feature requires ${minTier} tier or higher`,
          requiredTier: minTier,
          currentTier: req.user.tier,
        });
      }

      next();
    } catch (error) {
      logger.error('Min tier gate error:', error);
      res.status(500).json({ error: 'Failed to verify tier' });
    }
  };
};
