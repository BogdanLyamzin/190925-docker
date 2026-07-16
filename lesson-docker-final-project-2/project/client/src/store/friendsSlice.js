import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api, getErrorMessage } from '../services/api.js';

export const searchUsers = createAsyncThunk('friends/searchUsers', async (q, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/users', { params: q ? { q } : {} });
    return data.users;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const fetchFriends = createAsyncThunk('friends/fetchFriends', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/users/friends');
    return data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const sendFriendRequest = createAsyncThunk('friends/request', async (id, { rejectWithValue }) => {
  try {
    await api.post(`/users/${id}/request`);
    return id;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const acceptFriendRequest = createAsyncThunk('friends/accept', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.post(`/users/${id}/accept`);
    return data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const removeFriend = createAsyncThunk('friends/remove', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/users/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

const friendsSlice = createSlice({
  name: 'friends',
  initialState: {
    friends: [],
    requests: [],
    searchResults: [],
    status: 'idle',
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(searchUsers.fulfilled, (state, action) => {
        state.searchResults = action.payload;
      })
      .addCase(fetchFriends.fulfilled, (state, action) => {
        state.friends = action.payload.friends;
        state.requests = action.payload.requests;
      })
      .addCase(acceptFriendRequest.fulfilled, (state, action) => {
        state.friends = action.payload.friends;
        state.requests = action.payload.requests;
      })
      .addCase(removeFriend.fulfilled, (state, action) => {
        state.friends = state.friends.filter((friend) => friend._id !== action.payload);
        state.requests = state.requests.filter((request) => request._id !== action.payload);
      })
      .addMatcher(
        (action) => action.type.startsWith('friends/') && action.type.endsWith('/pending'),
        (state) => {
          state.status = 'loading';
          state.error = null;
        }
      )
      .addMatcher(
        (action) => action.type.startsWith('friends/') && action.type.endsWith('/fulfilled'),
        (state) => {
          state.status = 'succeeded';
        }
      )
      .addMatcher(
        (action) => action.type.startsWith('friends/') && action.type.endsWith('/rejected'),
        (state, action) => {
          state.status = 'failed';
          state.error = action.payload;
        }
      );
  }
});

export default friendsSlice.reducer;
