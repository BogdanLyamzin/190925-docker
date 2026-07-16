import bcrypt from 'bcryptjs';
import express, { Request, Response } from 'express';
import { auth, signToken } from '../middleware/auth.js';
import User from '../models/User.js';

const router = express.Router();

router.post('/register', async (req: Request, res: Response) => {
  try {
    const { username, email, password, fullName } = req.body;

    if (!username || !email || !password || !fullName) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const existing = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { username: username.toLowerCase() }]
    });

    if (existing) {
      return res.status(409).json({ message: 'User with this email or username already exists' });
    }

    const hashed = await bcrypt.hash(password, 12);
    const user = await User.create({
      username,
      email,
      password: hashed,
      fullName
    });

    res.status(201).json({
      token: signToken(user),
      user: user.toPublicJSON()
    });
  } catch (error) {
    res.status(500).json({ message: 'Registration failed' });
  }
});

router.post('/login', async (req: Request, res: Response) => {
  try {
    const { login, password } = req.body;

    const user = await User.findOne({
      $or: [{ email: login?.toLowerCase() }, { username: login?.toLowerCase() }]
    });

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const matches = await bcrypt.compare(password, user.password);
    if (!matches) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    res.json({
      token: signToken(user),
      user: user.toPublicJSON()
    });
  } catch (error) {
    res.status(500).json({ message: 'Login failed' });
  }
});

router.get('/me', auth, async (req: Request, res: Response) => {
  res.json({ user: req.user });
});

export default router;
