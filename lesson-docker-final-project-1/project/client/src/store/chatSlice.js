import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api, getErrorMessage } from '../services/api.js';

export const fetchConversations = createAsyncThunk('chat/fetchConversations', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/messages/conversations');
    return data.conversations;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const startConversation = createAsyncThunk('chat/startConversation', async (friendId, { rejectWithValue }) => {
  try {
    const { data } = await api.post(`/messages/conversations/${friendId}`);
    return data.conversation;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const fetchMessages = createAsyncThunk('chat/fetchMessages', async (conversationId, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/messages/conversations/${conversationId}/messages`);
    return { conversationId, messages: data.messages };
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const sendMessage = createAsyncThunk('chat/sendMessage', async ({ conversationId, text }, { rejectWithValue }) => {
  try {
    const { data } = await api.post(`/messages/conversations/${conversationId}/messages`, { text });
    return { conversationId, message: data.message };
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

function upsertConversation(conversations, conversation) {
  const index = conversations.findIndex((item) => item._id === conversation._id);
  if (index === -1) {
    conversations.unshift(conversation);
  } else {
    conversations[index] = conversation;
  }
}

function pushUniqueMessage(messages, message) {
  if (!messages.some((item) => item._id === message._id)) {
    messages.push(message);
  }
}

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    conversations: [],
    messagesByConversation: {},
    activeConversationId: null,
    status: 'idle',
    error: null
  },
  reducers: {
    setActiveConversation(state, action) {
      state.activeConversationId = action.payload;
    },
    receiveSocketMessage(state, action) {
      const { conversationId, message } = action.payload;
      if (!state.messagesByConversation[conversationId]) {
        state.messagesByConversation[conversationId] = [];
      }
      pushUniqueMessage(state.messagesByConversation[conversationId], message);
      const conversation = state.conversations.find((item) => item._id === conversationId);
      if (conversation) {
        conversation.lastMessage = message.text;
        conversation.updatedAt = message.createdAt;
      }
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchConversations.fulfilled, (state, action) => {
        state.conversations = action.payload;
      })
      .addCase(startConversation.fulfilled, (state, action) => {
        upsertConversation(state.conversations, action.payload);
        state.activeConversationId = action.payload._id;
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.messagesByConversation[action.payload.conversationId] = action.payload.messages;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        if (!state.messagesByConversation[action.payload.conversationId]) {
          state.messagesByConversation[action.payload.conversationId] = [];
        }
        pushUniqueMessage(state.messagesByConversation[action.payload.conversationId], action.payload.message);
      })
      .addMatcher(
        (action) => action.type.startsWith('chat/') && action.type.endsWith('/pending'),
        (state) => {
          state.status = 'loading';
          state.error = null;
        }
      )
      .addMatcher(
        (action) => action.type.startsWith('chat/') && action.type.endsWith('/fulfilled'),
        (state) => {
          state.status = 'succeeded';
        }
      )
      .addMatcher(
        (action) => action.type.startsWith('chat/') && action.type.endsWith('/rejected'),
        (state, action) => {
          state.status = 'failed';
          state.error = action.payload;
        }
      );
  }
});

export const { receiveSocketMessage, setActiveConversation } = chatSlice.actions;
export default chatSlice.reducer;
