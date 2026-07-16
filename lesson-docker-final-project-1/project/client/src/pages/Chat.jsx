import { Send } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Avatar from '../components/Avatar.jsx';
import { fetchFriends } from '../store/friendsSlice.js';
import { fetchConversations, fetchMessages, sendMessage, setActiveConversation, startConversation } from '../store/chatSlice.js';

export default function Chat() {
  const dispatch = useDispatch();
  const [text, setText] = useState('');
  const me = useSelector((state) => state.auth.user);
  const friends = useSelector((state) => state.friends.friends);
  const { conversations, activeConversationId, messagesByConversation } = useSelector((state) => state.chat);

  const activeConversation = conversations.find((conversation) => conversation._id === activeConversationId);
  const messages = messagesByConversation[activeConversationId] || [];

  const partner = useMemo(() => {
    return activeConversation?.members?.find((member) => member._id !== me?._id);
  }, [activeConversation, me]);

  useEffect(() => {
    dispatch(fetchFriends());
    dispatch(fetchConversations());
  }, [dispatch]);

  useEffect(() => {
    if (activeConversationId) {
      dispatch(fetchMessages(activeConversationId));
    }
  }, [activeConversationId, dispatch]);

  const chooseFriend = async (friendId) => {
    const result = await dispatch(startConversation(friendId));
    const id = result.payload?._id;
    if (id) {
      dispatch(fetchMessages(id));
    }
  };

  const submit = (event) => {
    event.preventDefault();
    if (!text.trim() || !activeConversationId) return;
    dispatch(sendMessage({ conversationId: activeConversationId, text }));
    setText('');
  };

  return (
    <div className="grid min-h-[calc(100vh-8rem)] overflow-hidden rounded-lg border border-neutral-200 bg-white lg:grid-cols-[320px_1fr]">
      <aside className="border-b border-neutral-200 lg:border-b-0 lg:border-r">
        <div className="border-b border-neutral-200 p-4">
          <h1 className="section-title">Чат</h1>
        </div>
        <div className="max-h-64 overflow-auto p-3 lg:max-h-[calc(100vh-14rem)]">
          <p className="mb-2 px-2 text-xs font-bold uppercase text-neutral-400">Диалоги</p>
          {conversations.map((conversation) => {
            const member = conversation.members.find((item) => item._id !== me?._id);
            return (
              <button
                key={conversation._id}
                className={`chat-row ${activeConversationId === conversation._id ? 'chat-row-active' : ''}`}
                onClick={() => dispatch(setActiveConversation(conversation._id))}
              >
                <Avatar user={member} size="sm" />
                <span className="min-w-0 text-left">
                  <span className="block truncate font-semibold">{member?.fullName}</span>
                  <span className="block truncate text-sm text-neutral-500">{conversation.lastMessage || '@' + member?.username}</span>
                </span>
              </button>
            );
          })}
          <p className="mb-2 mt-4 px-2 text-xs font-bold uppercase text-neutral-400">Друзья</p>
          {friends.map((friend) => (
            <button key={friend._id} className="chat-row" onClick={() => chooseFriend(friend._id)}>
              <Avatar user={friend} size="sm" />
              <span className="font-semibold">{friend.fullName}</span>
            </button>
          ))}
        </div>
      </aside>

      <section className="flex min-h-[520px] flex-col">
        <header className="flex h-16 items-center gap-3 border-b border-neutral-200 px-4">
          {partner ? <Avatar user={partner} size="sm" /> : null}
          <div>
            <p className="font-semibold">{partner?.fullName || 'Выберите диалог'}</p>
            {partner ? <p className="text-sm text-neutral-500">@{partner.username}</p> : null}
          </div>
        </header>

        <div className="flex-1 space-y-3 overflow-auto bg-neutral-50 p-4">
          {messages.map((message) => {
            const mine = message.sender?._id === me?._id;
            return (
              <div key={message._id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                <p className={`message ${mine ? 'message-mine' : 'message-friend'}`}>{message.text}</p>
              </div>
            );
          })}
        </div>

        <form onSubmit={submit} className="flex gap-3 border-t border-neutral-200 p-4">
          <input value={text} onChange={(e) => setText(e.target.value)} className="input" placeholder="Сообщение" disabled={!activeConversationId} />
          <button className="btn-primary" disabled={!activeConversationId}>
            <Send className="h-4 w-4" />
          </button>
        </form>
      </section>
    </div>
  );
}
