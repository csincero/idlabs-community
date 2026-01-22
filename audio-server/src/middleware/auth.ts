import { Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { logger } from '../utils/logger';

export interface AuthUser {
  userId: string;
  address: string;
  tokenId?: number;
  tier?: string;
}

export interface AuthenticatedSocket extends Socket {
  user?: AuthUser;
}

export const authMiddleware = (
  socket: AuthenticatedSocket,
  next: (err?: Error) => void
) => {
  try {
    const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      logger.warn('Socket connection rejected: No token provided');
      return next(new Error('Authentication required'));
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'default-secret'
    ) as AuthUser;

    socket.user = decoded;
    logger.info(`Socket authenticated: ${decoded.address}`);
    next();
  } catch (error) {
    logger.warn('Socket connection rejected: Invalid token');
    next(new Error('Invalid token'));
  }
};
