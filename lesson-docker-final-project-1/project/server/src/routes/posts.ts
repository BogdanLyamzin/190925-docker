import express, { Request, Response } from 'express';
import { auth } from '../middleware/auth.js';
import Post from '../models/Post.js';
import type { AppSocketServer } from '../types.js';

const router = express.Router();

const populatePost = [
  { path: 'author', select: 'username fullName avatar' },
  { path: 'comments.user', select: 'username fullName avatar' }
];

function parseTags(tags: unknown = ''): string[] {
  if (Array.isArray(tags)) {
    return tags.map((tag) => String(tag).trim().toLowerCase()).filter(Boolean);
  }

  return String(tags)
    .split(',')
    .map((tag) => tag.trim().replace(/^#/, '').toLowerCase())
    .filter(Boolean);
}

router.get('/', auth, async (req: Request, res: Response) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const filter = q
    ? {
        $or: [
          { caption: { $regex: q, $options: 'i' } },
          { tags: { $regex: q.replace(/^#/, ''), $options: 'i' } }
        ]
      }
    : {};

  const posts = await Post.find(filter).sort({ createdAt: -1 }).limit(50).populate(populatePost);
  res.json({ posts });
});

router.post('/', auth, async (req: Request, res: Response) => {
  const { caption, imageUrl, tags } = req.body;

  if (!caption) {
    res.status(400).json({ message: 'Caption is required' });
    return;
  }

  const post = await Post.create({
    author: req.user._id,
    caption,
    imageUrl,
    tags: parseTags(tags)
  });

  const populated = await post.populate(populatePost);
  const io = req.app.get('io') as AppSocketServer;
  io.emit('post:created', populated);
  res.status(201).json({ post: populated });
});

router.get('/:id', auth, async (req: Request, res: Response) => {
  const post = await Post.findById(req.params.id).populate(populatePost);
  if (!post) {
    res.status(404).json({ message: 'Post not found' });
    return;
  }
  res.json({ post });
});

router.patch('/:id', auth, async (req: Request, res: Response) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    res.status(404).json({ message: 'Post not found' });
    return;
  }

  if (!post.author.equals(req.user._id)) {
    res.status(403).json({ message: 'Only author can edit this post' });
    return;
  }

  if ('caption' in req.body) post.caption = req.body.caption;
  if ('imageUrl' in req.body) post.imageUrl = req.body.imageUrl;
  if ('tags' in req.body) post.tags = parseTags(req.body.tags);

  await post.save();
  const populated = await post.populate(populatePost);

  const io = req.app.get('io') as AppSocketServer;
  io.emit('post:updated', populated);
  res.json({ post: populated });
});

router.delete('/:id', auth, async (req: Request, res: Response) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    res.status(404).json({ message: 'Post not found' });
    return;
  }

  if (!post.author.equals(req.user._id)) {
    res.status(403).json({ message: 'Only author can delete this post' });
    return;
  }

  await post.deleteOne();
  const io = req.app.get('io') as AppSocketServer;
  io.emit('post:deleted', { id: req.params.id });
  res.json({ message: 'Post deleted' });
});

router.post('/:id/like', auth, async (req: Request, res: Response) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    res.status(404).json({ message: 'Post not found' });
    return;
  }

  const liked = post.likes.some((id) => id.equals(req.user._id));
  post.likes = liked
    ? post.likes.filter((id) => !id.equals(req.user._id))
    : [...post.likes, req.user._id];

  await post.save();
  const populated = await post.populate(populatePost);

  const io = req.app.get('io') as AppSocketServer;
  io.emit('post:updated', populated);
  res.json({ post: populated });
});

router.post('/:id/comments', auth, async (req: Request, res: Response) => {
  const { text } = req.body;
  if (!text) {
    res.status(400).json({ message: 'Comment text is required' });
    return;
  }

  const post = await Post.findById(req.params.id);
  if (!post) {
    res.status(404).json({ message: 'Post not found' });
    return;
  }

  post.comments.push({ user: req.user._id, text });
  await post.save();

  const populated = await post.populate(populatePost);
  const io = req.app.get('io') as AppSocketServer;
  io.emit('post:updated', populated);
  res.status(201).json({ post: populated });
});

export default router;
