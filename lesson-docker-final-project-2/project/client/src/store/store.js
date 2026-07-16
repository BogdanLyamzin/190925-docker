import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice.js';
import chatReducer from './chatSlice.js';
import friendsReducer from './friendsSlice.js';
import postsReducer from './postsSlice.js';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    posts: postsReducer,
    friends: friendsReducer,
    chat: chatReducer
  }
});
