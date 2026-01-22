import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';

import { authMiddleware } from './middleware/auth';
import { RoomManager } from './rooms/RoomManager';
import { setupSignalingHandlers } from './handlers/signaling';
import { logger } from './utils/logger';

dotenv.config();

const app = express();
const httpServer = createServer(app);

// CORS configuration
const corsOrigins = (process.env.CORS_ORIGINS || 'http://localhost:3000').split(',');

const io = new Server(httpServer, {
  cors: {
    origin: corsOrigins,
    methods: ['GET', 'POST'],
    credentials: true,
  },
  transports: ['websocket', 'polling'],
});

// Express middleware
app.use(cors({ origin: corsOrigins, credentials: true }));
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    rooms: RoomManager.getInstance().getRoomCount(),
    connections: io.engine.clientsCount,
  });
});

// Room stats endpoint
app.get('/rooms', (req, res) => {
  const rooms = RoomManager.getInstance().getAllRooms();
  res.json(rooms);
});

// Socket.IO authentication middleware
io.use(authMiddleware);

// Setup signaling handlers
setupSignalingHandlers(io);

// Start server
const PORT = process.env.PORT || 3002;
httpServer.listen(PORT, () => {
  logger.info(`Audio server running on port ${PORT}`);
  logger.info(`CORS origins: ${corsOrigins.join(', ')}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down...');
  httpServer.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

export { io };
