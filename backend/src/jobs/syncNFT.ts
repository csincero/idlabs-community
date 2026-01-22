import Bull from 'bull';
import { prisma } from '../services/prisma';
import { blockchainService } from '../services/blockchain';
import { logger } from '../services/logger';

// Create Bull queue
const syncQueue = new Bull('nft-sync', {
  redis: process.env.REDIS_URL || 'redis://localhost:6379',
});

// Process sync jobs
syncQueue.process(async (job) => {
  const { address } = job.data;

  try {
    logger.info(`Syncing NFT data for ${address}`);

    const nftData = await blockchainService.getNFTData(address);

    if (nftData) {
      await prisma.user.update({
        where: { walletAddress: address.toLowerCase() },
        data: {
          tokenId: nftData.tokenId,
          tier: nftData.tier as any,
          points: nftData.points,
        },
      });

      logger.info(`Synced NFT data for ${address}: tier=${nftData.tier}, points=${nftData.points}`);
    }

    return { success: true, address };
  } catch (error) {
    logger.error(`Error syncing NFT for ${address}:`, error);
    throw error;
  }
});

// Schedule periodic sync for all users
export async function scheduleSyncAll() {
  const users = await prisma.user.findMany({
    where: {
      tokenId: { not: null },
    },
    select: {
      walletAddress: true,
    },
  });

  for (const user of users) {
    await syncQueue.add(
      { address: user.walletAddress },
      {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
      }
    );
  }

  logger.info(`Scheduled sync for ${users.length} users`);
}

// Queue single user sync
export async function queueUserSync(address: string) {
  await syncQueue.add(
    { address },
    {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 1000,
      },
    }
  );
}

// Error handler
syncQueue.on('failed', (job, err) => {
  logger.error(`Job ${job.id} failed:`, err);
});

syncQueue.on('completed', (job, result) => {
  logger.info(`Job ${job.id} completed:`, result);
});

export { syncQueue };
