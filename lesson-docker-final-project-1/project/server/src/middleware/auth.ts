import jwt from 'jsonwebtoken';
import type { NextFunction, Request, Response } from 'express';
import User from '../models/User.js';
import type { AuthUser } from '../types.js';

interface JwtPayload {
  id: string;
}

export async function auth(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;

    if (!token) {
      res.status(401).json({ message: 'Authorization token is required' });
      return;
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret') as JwtPayload;
    const user = await User.findById(payload.id).select('-password');

    if (!user) {
      res.status(401).json({ message: 'User not found' });
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
}

export function signToken(user: AuthUser): string {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'dev_secret', {
    expiresIn: '7d'
  });
}
