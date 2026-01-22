import { prisma } from './prisma';
import { logger } from './logger';

class PointsService {
  // Point values for different actions
  private readonly POINT_VALUES = {
    CREATE_POST: 10,
    CREATE_COMMENT: 5,
    RECEIVE_LIKE: 2,
    JOIN_AUDIO_ROOM: 3,
    VOTE_PROPOSAL: 15,
    CREATE_PROPOSAL: 50,
    DAILY_LOGIN: 5,
  };

  async addPoints(
    userId: string,
    amount: number,
    reason: string
  ): Promise<void> {
    try {
      await prisma.$transaction([
        prisma.user.update({
          where: { id: userId },
          data: { points: { increment: amount } },
        }),
        prisma.pointsHistory.create({
          data: {
            userId,
            amount,
            reason,
          },
        }),
      ]);

      logger.info(`Added ${amount} points to user ${userId}: ${reason}`);
    } catch (error) {
      logger.error('Error adding points:', error);
      throw error;
    }
  }

  async deductPoints(
    userId: string,
    amount: number,
    reason: string
  ): Promise<boolean> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { points: true },
      });

      if (!user || user.points < amount) {
        return false;
      }

      await prisma.$transaction([
        prisma.user.update({
          where: { id: userId },
          data: { points: { decrement: amount } },
        }),
        prisma.pointsHistory.create({
          data: {
            userId,
            amount: -amount,
            reason,
          },
        }),
      ]);

      logger.info(`Deducted ${amount} points from user ${userId}: ${reason}`);
      return true;
    } catch (error) {
      logger.error('Error deducting points:', error);
      throw error;
    }
  }

  async getPointsHistory(
    userId: string,
    limit: number = 50
  ): Promise<any[]> {
    return prisma.pointsHistory.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  async getTotalPoints(userId: string): Promise<number> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { points: true },
    });
    return user?.points || 0;
  }

  // Award points for specific actions
  async awardForPost(userId: string): Promise<void> {
    await this.addPoints(userId, this.POINT_VALUES.CREATE_POST, 'Created a post');
  }

  async awardForComment(userId: string): Promise<void> {
    await this.addPoints(userId, this.POINT_VALUES.CREATE_COMMENT, 'Added a comment');
  }

  async awardForLike(userId: string): Promise<void> {
    await this.addPoints(userId, this.POINT_VALUES.RECEIVE_LIKE, 'Received a like');
  }

  async awardForAudioRoom(userId: string): Promise<void> {
    await this.addPoints(userId, this.POINT_VALUES.JOIN_AUDIO_ROOM, 'Joined audio room');
  }

  async awardForVote(userId: string): Promise<void> {
    await this.addPoints(userId, this.POINT_VALUES.VOTE_PROPOSAL, 'Voted on proposal');
  }

  async awardForProposal(userId: string): Promise<void> {
    await this.addPoints(userId, this.POINT_VALUES.CREATE_PROPOSAL, 'Created a proposal');
  }

  async awardDailyLogin(userId: string): Promise<void> {
    // Check if already awarded today
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const existingAward = await prisma.pointsHistory.findFirst({
      where: {
        userId,
        reason: 'Daily login bonus',
        createdAt: { gte: today },
      },
    });

    if (!existingAward) {
      await this.addPoints(userId, this.POINT_VALUES.DAILY_LOGIN, 'Daily login bonus');
    }
  }
}

export const pointsService = new PointsService();
