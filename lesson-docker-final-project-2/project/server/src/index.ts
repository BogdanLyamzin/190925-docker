import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import http from 'http';
import jwt from 'jsonwebtoken';
import morgan from 'morgan';
import { Server, Socket } from 'socket.io';
import { connectDb } from './config/db.js';
import authRoutes from './routes/auth.js';
import messageRoutes from './routes/messages.js';
import postRoutes from './routes/posts.js';
import userRoutes from './routes/users.js';

dotenv.config();

const app = express();
const server = http.createServer(app);
const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

interface JwtPayload {
  id: string;
}

interface AuthenticatedSocket extends Socket {
  userId: string;
}

const io = new Server(server, {
  cors: {
    origin: clientUrl,
    credentials: true
  }
});

app.set('io', io);

app.use(cors({ origin: clientUrl, credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(morgan('dev'));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/messages', messageRoutes);

app.use((_req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use((err: Error & { status?: number }, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
});

io.use((socket, next) => {
  try {
    const authSocket = socket as AuthenticatedSocket;
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error('Socket auth token is required'));
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret') as JwtPayload;
    authSocket.userId = payload.id;
    next();
  } catch (error) {
    next(new Error('Invalid socket token'));
  }
});

io.on('connection', (socket) => {
  const authSocket = socket as AuthenticatedSocket;
  socket.join(authSocket.userId);
  io.emit('user:online', { userId: authSocket.userId });

  socket.on('typing:start', ({ conversationId }: { conversationId: string }) => {
    socket.broadcast.emit('typing:start', {
      conversationId,
      userId: authSocket.userId
    });
  });

  socket.on('typing:stop', ({ conversationId }: { conversationId: string }) => {
    socket.broadcast.emit('typing:stop', {
      conversationId,
      userId: authSocket.userId
    });
  });

  socket.on('disconnect', () => {
    io.emit('user:offline', { userId: authSocket.userId });
  });
});

const port = process.env.PORT || 5000;

connectDb()
  .then(() => {
    server.listen(port, () => {
      console.log(`API listening on http://localhost:${port}`);
    });
  })
  .catch((error: Error) => {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  });
