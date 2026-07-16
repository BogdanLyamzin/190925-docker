import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, Route, Routes } from 'react-router-dom';
import { io } from 'socket.io-client';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Chat from './pages/Chat.jsx';
import Explore from './pages/Explore.jsx';
import Feed from './pages/Feed.jsx';
import Friends from './pages/Friends.jsx';
import Login from './pages/Login.jsx';
import Profile from './pages/Profile.jsx';
import Register from './pages/Register.jsx';
import Settings from './pages/Settings.jsx';
import { fetchFriends } from './store/friendsSlice.js';
import { socketPostRemove, socketPostUpsert } from './store/postsSlice.js';
import { receiveSocketMessage } from './store/chatSlice.js';

const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

function RealtimeBridge() {
  const dispatch = useDispatch();
  const token = useSelector((state) => state.auth.token);

  useEffect(() => {
    if (!token) return undefined;

    const socket = io(backendUrl, {
      auth: { token }
    });

    socket.on('post:created', (post) => dispatch(socketPostUpsert(post)));
    socket.on('post:updated', (post) => dispatch(socketPostUpsert(post)));
    socket.on('post:deleted', ({ id }) => dispatch(socketPostRemove(id)));
    socket.on('message:new', (payload) => dispatch(receiveSocketMessage(payload)));
    socket.on('friend:request', () => dispatch(fetchFriends()));
    socket.on('friend:accepted', () => dispatch(fetchFriends()));

    return () => socket.disconnect();
  }, [dispatch, token]);

  return null;
}

export default function App() {
  return (
    <>
      <RealtimeBridge />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Feed />} />
          <Route path="explore" element={<Explore />} />
          <Route path="friends" element={<Friends />} />
          <Route path="chat" element={<Chat />} />
          <Route path="profile" element={<Profile />} />
          <Route path="settings" element={<Settings />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
