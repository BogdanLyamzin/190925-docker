import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api, getErrorMessage } from '../services/api.js';

export const fetchPosts = createAsyncThunk('posts/fetch', async (q = '', { rejectWithValue }) => {
  try {
    const { data } = await api.get('/posts', { params: q ? { q } : {} });
    return data.posts;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const createPost = createAsyncThunk('posts/create', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/posts', payload);
    return data.post;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const updatePost = createAsyncThunk('posts/update', async ({ id, values }, { rejectWithValue }) => {
  try {
    const { data } = await api.patch(`/posts/${id}`, values);
    return data.post;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const deletePost = createAsyncThunk('posts/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/posts/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const toggleLike = createAsyncThunk('posts/like', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.post(`/posts/${id}/like`);
    return data.post;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const addComment = createAsyncThunk('posts/comment', async ({ id, text }, { rejectWithValue }) => {
  try {
    const { data } = await api.post(`/posts/${id}/comments`, { text });
    return data.post;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

function upsertPost(posts, post) {
  const index = posts.findIndex((item) => item._id === post._id);
  if (index === -1) {
    posts.unshift(post);
  } else {
    posts[index] = post;
  }
}

const postsSlice = createSlice({
  name: 'posts',
  initialState: {
    items: [],
    status: 'idle',
    error: null
  },
  reducers: {
    socketPostUpsert(state, action) {
      upsertPost(state.items, action.payload);
    },
    socketPostRemove(state, action) {
      state.items = state.items.filter((post) => post._id !== action.payload);
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPosts.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(createPost.fulfilled, (state, action) => {
        upsertPost(state.items, action.payload);
      })
      .addCase(updatePost.fulfilled, (state, action) => {
        upsertPost(state.items, action.payload);
      })
      .addCase(toggleLike.fulfilled, (state, action) => {
        upsertPost(state.items, action.payload);
      })
      .addCase(addComment.fulfilled, (state, action) => {
        upsertPost(state.items, action.payload);
      })
      .addCase(deletePost.fulfilled, (state, action) => {
        state.items = state.items.filter((post) => post._id !== action.payload);
      })
      .addMatcher(
        (action) => action.type.startsWith('posts/') && action.type.endsWith('/rejected'),
        (state, action) => {
          state.status = 'failed';
          state.error = action.payload;
        }
      );
  }
});

export const { socketPostUpsert, socketPostRemove } = postsSlice.actions;
export default postsSlice.reducer;
