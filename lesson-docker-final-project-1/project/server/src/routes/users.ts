import express, { Request, Response } from 'express';
import { auth } from '../middleware/auth.js';
import User, { IUser } from '../models/User.js';
import type { AppSocketServer } from '../types.js';

const router = express.Router();

const publicUserSelect = '-password -email';
type SettingsUpdate = Partial<Pick<IUser, 'fullName' | 'bio' | 'avatar' | 'website' | 'location' | 'isPrivate'>>;

router.get('/', auth, async (req: Request, res: Response) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const filter = q
    ? {
        _id: { $ne: req.user._id },
        $or: [
          { username: { $regex: q, $options: 'i' } },
          { fullName: { $regex: q, $options: 'i' } },
          { bio: { $regex: q, $options: 'i' } }
        ]
      }
    : { _id: { $ne: req.user._id } };

  const users = await User.find(filter).select(publicUserSelect).limit(30);
  res.json({ users });
});

router.get('/friends', auth, async (req: Request, res: Response) => {
  const user = await User.findById(req.user._id)
    .populate('friends', publicUserSelect)
    .populate('friendRequests', publicUserSelect);

  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return;
  }

  res.json({
    friends: user.friends,
    requests: user.friendRequests
  });
});

router.get('/:id', auth, async (req: Request, res: Response) => {
  const user = await User.findById(req.params.id).select(publicUserSelect);
  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return;
  }
  res.json({ user });
});

router.patch('/me/settings', auth, async (req: Request, res: Response) => {
  const allowed = ['fullName', 'bio', 'avatar', 'website', 'location', 'isPrivate'] as const;
  const updates: SettingsUpdate = {};

  for (const key of allowed) {
    if (key in req.body) {
      updates[key] = req.body[key] as never;
    }
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-password');
  res.json({ user });
});

router.post('/:id/request', auth, async (req: Request, res: Response) => {
  if (req.params.id === req.user._id.toString()) {
    res.status(400).json({ message: 'You cannot add yourself' });
    return;
  }

  const target = await User.findById(req.params.id);
  if (!target) {
    res.status(404).json({ message: 'User not found' });
    return;
  }

  if (target.friends.some((id) => id.equals(req.user._id))) {
    res.status(409).json({ message: 'Already friends' });
    return;
  }

  if (!target.friendRequests.some((id) => id.equals(req.user._id))) {
    target.friendRequests.push(req.user._id);
    await target.save();
  }

  const io = req.app.get('io') as AppSocketServer;
  io.to(target._id.toString()).emit('friend:request', {
    from: req.user
  });

  res.json({ message: 'Friend request sent' });
});

router.post('/:id/accept', auth, async (req: Request, res: Response) => {
  const requester = await User.findById(req.params.id);
  const current = await User.findById(req.user._id);

  if (!requester || !current) {
    res.status(404).json({ message: 'User not found' });
    return;
  }

  current.friendRequests = current.friendRequests.filter((id) => !id.equals(requester._id));

  if (!current.friends.some((id) => id.equals(requester._id))) {
    current.friends.push(requester._id);
  }

  if (!requester.friends.some((id) => id.equals(current._id))) {
    requester.friends.push(current._id);
  }

  await Promise.all([current.save(), requester.save()]);

  const io = req.app.get('io') as AppSocketServer;
  io.to(requester._id.toString()).emit('friend:accepted', {
    by: current.toPublicJSON()
  });

  const populated = await User.findById(current._id)
    .populate('friends', publicUserSelect)
    .populate('friendRequests', publicUserSelect);

  res.json({ friends: populated?.friends || [], requests: populated?.friendRequests || [] });
});

router.delete('/:id', auth, async (req: Request, res: Response) => {
  await Promise.all([
    User.findByIdAndUpdate(req.user._id, { $pull: { friends: req.params.id, friendRequests: req.params.id } }),
    User.findByIdAndUpdate(req.params.id, { $pull: { friends: req.user._id, friendRequests: req.user._id } })
  ]);

  res.json({ message: 'Relationship removed' });
});

export default router;
