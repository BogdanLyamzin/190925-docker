import { MessageCircle, Search, UserCheck, UserMinus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import Avatar from '../components/Avatar.jsx';
import { acceptFriendRequest, fetchFriends, removeFriend, searchUsers, sendFriendRequest } from '../store/friendsSlice.js';
import { startConversation } from '../store/chatSlice.js';

export default function Friends() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const { friends, requests, searchResults } = useSelector((state) => state.friends);

  useEffect(() => {
    dispatch(fetchFriends());
  }, [dispatch]);

  const openChat = async (friendId) => {
    await dispatch(startConversation(friendId));
    navigate('/chat');
  };

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="section-title">Друзья</h1>
          <button className="btn-secondary" onClick={() => dispatch(fetchFriends())}>Обновить</button>
        </div>
        {friends.map((friend) => (
          <article key={friend._id} className="panel flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Avatar user={friend} />
              <div>
                <p className="font-semibold">{friend.fullName}</p>
                <p className="text-sm text-neutral-500">@{friend.username}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="icon-btn" onClick={() => openChat(friend._id)} aria-label="Написать">
                <MessageCircle className="h-4 w-4" />
              </button>
              <button className="icon-btn" onClick={() => dispatch(removeFriend(friend._id))} aria-label="Удалить">
                <UserMinus className="h-4 w-4" />
              </button>
            </div>
          </article>
        ))}
        {!friends.length ? <p className="empty">Список друзей пуст.</p> : null}
      </section>

      <section className="space-y-6">
        <div>
          <h2 className="section-title">Заявки</h2>
          <div className="mt-3 space-y-3">
            {requests.map((request) => (
              <article key={request._id} className="panel flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar user={request} />
                  <div>
                    <p className="font-semibold">{request.fullName}</p>
                    <p className="text-sm text-neutral-500">@{request.username}</p>
                  </div>
                </div>
                <button className="btn-secondary" onClick={() => dispatch(acceptFriendRequest(request._id))}>
                  <UserCheck className="h-4 w-4" />
                  Принять
                </button>
              </article>
            ))}
            {!requests.length ? <p className="empty">Новых заявок нет.</p> : null}
          </div>
        </div>

        <div className="panel space-y-4">
          <form
            className="flex gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              dispatch(searchUsers(q));
            }}
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-neutral-400" />
              <input value={q} onChange={(e) => setQ(e.target.value)} className="input pl-10" placeholder="Найти людей" />
            </div>
            <button className="btn-primary">Найти</button>
          </form>
          <div className="space-y-3">
            {searchResults.map((user) => (
              <article key={user._id} className="flex items-center justify-between rounded-lg border border-neutral-200 p-3">
                <div className="flex items-center gap-3">
                  <Avatar user={user} size="sm" />
                  <span className="font-semibold">@{user.username}</span>
                </div>
                <button className="btn-secondary" onClick={() => dispatch(sendFriendRequest(user._id))}>Добавить</button>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
