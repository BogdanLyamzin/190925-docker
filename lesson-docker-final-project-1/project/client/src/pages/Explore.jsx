import { Search } from 'lucide-react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Avatar from '../components/Avatar.jsx';
import PostCard from '../components/PostCard.jsx';
import { searchUsers, sendFriendRequest } from '../store/friendsSlice.js';
import { fetchPosts } from '../store/postsSlice.js';

export default function Explore() {
  const dispatch = useDispatch();
  const [q, setQ] = useState('');
  const users = useSelector((state) => state.friends.searchResults);
  const posts = useSelector((state) => state.posts.items);

  const submit = (event) => {
    event.preventDefault();
    dispatch(searchUsers(q));
    dispatch(fetchPosts(q));
  };

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="panel flex gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-neutral-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} className="input pl-10" placeholder="Люди, посты, теги" />
        </div>
        <button className="btn-primary">Найти</button>
      </form>

      <section>
        <h1 className="section-title">Люди</h1>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {users.map((user) => (
            <article key={user._id} className="panel flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar user={user} />
                <div>
                  <p className="font-semibold">{user.fullName}</p>
                  <p className="text-sm text-neutral-500">@{user.username}</p>
                </div>
              </div>
              <button className="btn-secondary" onClick={() => dispatch(sendFriendRequest(user._id))}>Добавить</button>
            </article>
          ))}
        </div>
      </section>

      <section className="max-w-[720px] space-y-4">
        <h2 className="section-title">Посты</h2>
        {posts.map((post) => (
          <PostCard key={post._id} post={post} />
        ))}
      </section>
    </div>
  );
}
