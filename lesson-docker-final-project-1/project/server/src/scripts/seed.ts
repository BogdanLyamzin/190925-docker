import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDb } from '../config/db.js';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import Post from '../models/Post.js';
import User from '../models/User.js';

dotenv.config();

const users = [
  {
    username: 'anna',
    email: 'anna@example.com',
    fullName: 'Anna Miller',
    bio: 'Street photos, coffee notes and small city stories.',
    location: 'Berlin',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&h=300&fit=crop&crop=faces'
  },
  {
    username: 'max',
    email: 'max@example.com',
    fullName: 'Max Carter',
    bio: 'Design student. Weekend runner. Always editing something.',
    location: 'Hamburg',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&h=300&fit=crop&crop=faces'
  },
  {
    username: 'lina',
    email: 'lina@example.com',
    fullName: 'Lina Costa',
    bio: 'Food, travel, and warm light.',
    location: 'Lisbon',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&h=300&fit=crop&crop=faces'
  }
];

const posts = [
  {
    username: 'anna',
    caption: 'Morning walk before the city wakes up.',
    imageUrl: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=1200&auto=format&fit=crop',
    tags: ['city', 'morning']
  },
  {
    username: 'max',
    caption: 'New poster draft. Keeping it simple today.',
    imageUrl: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1200&auto=format&fit=crop',
    tags: ['design', 'work']
  },
  {
    username: 'lina',
    caption: 'Tiny table, perfect lunch.',
    imageUrl: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=1200&auto=format&fit=crop',
    tags: ['food', 'travel']
  }
];

async function seed() {
  await connectDb();
  await Promise.all([
    User.deleteMany({}),
    Post.deleteMany({}),
    Conversation.deleteMany({}),
    Message.deleteMany({})
  ]);

  const password = await bcrypt.hash('password123', 12);
  const createdUsers = await User.insertMany(users.map((user) => ({ ...user, password })));
  const byUsername = Object.fromEntries(createdUsers.map((user) => [user.username, user]));

  for (const user of createdUsers) {
    user.friends = createdUsers.filter((friend) => !friend._id.equals(user._id)).map((friend) => friend._id);
    await user.save();
  }

  const createdPosts = await Post.insertMany(
    posts.map((post) => ({
      author: byUsername[post.username]._id,
      caption: post.caption,
      imageUrl: post.imageUrl,
      tags: post.tags,
      likes: createdUsers.filter((user) => user.username !== post.username).map((user) => user._id)
    }))
  );

  const conversation = await Conversation.create({
    members: [byUsername.anna._id, byUsername.max._id],
    lastMessage: 'See you in the app!'
  });

  await Message.insertMany([
    {
      conversation: conversation._id,
      sender: byUsername.anna._id,
      text: 'Hey Max, I just published a new photo.',
      readBy: [byUsername.anna._id]
    },
    {
      conversation: conversation._id,
      sender: byUsername.max._id,
      text: 'Nice. See you in the app!',
      readBy: [byUsername.max._id]
    }
  ]);

  console.log(`Seeded ${createdUsers.length} users, ${createdPosts.length} posts and 1 conversation.`);
  console.log('Demo login: anna / password123');
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
