import express, { Request, Response } from 'express';
import { Types } from 'mongoose';
import { auth } from '../middleware/auth.js';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import User from '../models/User.js';
import type { AppSocketServer } from '../types.js';

const router = express.Router();
const publicUserSelect = 'username fullName avatar';

async function getOrCreateConversation(userId: Types.ObjectId, friendId: Types.ObjectId) {
  let conversation = await Conversation.findOne({
    members: { $all: [userId, friendId], $size: 2 }
  });

  if (!conversation) {
    conversation = await Conversation.create({
      members: [userId, friendId]
    });
  }

  return conversation;
}

async function ensureFriend(userId: Types.ObjectId, friendId: Types.ObjectId): Promise<boolean> {
  const user = await User.findById(userId);
  return Boolean(user?.friends.some((id) => id.equals(friendId)));
}

router.get('/conversations', auth, async (req: Request, res: Response) => {
  const conversations = await Conversation.find({ members: req.user._id })
    .sort({ updatedAt: -1 })
    .populate('members', publicUserSelect);

  res.json({ conversations });
});

router.post('/conversations/:friendId', auth, async (req: Request, res: Response) => {
  const friend = await User.findById(req.params.friendId).select(publicUserSelect);
  if (!friend) {
    res.status(404).json({ message: 'Friend not found' });
    return;
  }

  const isFriend = await ensureFriend(req.user._id, friend._id);
  if (!isFriend) {
    res.status(403).json({ message: 'Chat is available only with friends' });
    return;
  }

  const conversation = await getOrCreateConversation(req.user._id, friend._id);
  await conversation.populate('members', publicUserSelect);

  res.status(201).json({ conversation });
});

router.get('/conversations/:conversationId/messages', auth, async (req: Request, res: Response) => {
  const conversation = await Conversation.findById(req.params.conversationId);
  if (!conversation || !conversation.members.some((id) => id.equals(req.user._id))) {
    res.status(404).json({ message: 'Conversation not found' });
    return;
  }

  const messages = await Message.find({ conversation: conversation._id })
    .sort({ createdAt: 1 })
    .populate('sender', publicUserSelect);

  res.json({ messages });
});

router.post('/conversations/:conversationId/messages', auth, async (req: Request, res: Response) => {
  const { text } = req.body;
  if (!text) {
    res.status(400).json({ message: 'Message text is required' });
    return;
  }

  const conversation = await Conversation.findById(req.params.conversationId);
  if (!conversation || !conversation.members.some((id) => id.equals(req.user._id))) {
    res.status(404).json({ message: 'Conversation not found' });
    return;
  }

  const message = await Message.create({
    conversation: conversation._id,
    sender: req.user._id,
    text,
    readBy: [req.user._id]
  });

  conversation.lastMessage = text;
  await conversation.save();

  const populated = await message.populate('sender', publicUserSelect);
  const io = req.app.get('io') as AppSocketServer;

  conversation.members.forEach((memberId) => {
    io.to(memberId.toString()).emit('message:new', {
      conversationId: conversation._id,
      message: populated
    });
  });

  res.status(201).json({ message: populated });
});

export default router;
