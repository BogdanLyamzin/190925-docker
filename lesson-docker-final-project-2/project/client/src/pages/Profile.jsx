import { MapPin, Settings } from 'lucide-react';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import Avatar from '../components/Avatar.jsx';
import PostCard from '../components/PostCard.jsx';
import { fetchPosts } from '../store/postsSlice.js';

export default function Profile() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const posts = useSelector((state) => state.posts.items).filter((post) => post.author?._id === user?._id);

  useEffect(() => {
    dispatch(fetchPosts());
  }, [dispatch]);

  return (
    <div className="space-y-6">
      <section className="panel">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-5">
            <Avatar user={user} size="lg" />
            <div>
              <h1 className="text-2xl font-black">{user?.fullName}</h1>
              <p className="text-neutral-500">@{user?.username}</p>
              {user?.location ? (
                <p className="mt-2 flex items-center gap-1 text-sm text-neutral-600">
                  <MapPin className="h-4 w-4" />
                  {user.location}
                </p>
              ) : null}
            </div>
          </div>
          <Link className="btn-secondary" to="/settings">
            <Settings className="h-4 w-4" />
            Настройки
          </Link>
        </div>
        {user?.bio ? <p className="mt-5 max-w-2xl leading-7">{user.bio}</p> : null}
        {user?.website ? <a href={user.website} className="link mt-3 block" target="_blank" rel="noreferrer">{user.website}</a> : null}
      </section>

      <section className="max-w-[720px] space-y-4">
        <h2 className="section-title">Мои посты</h2>
        {posts.map((post) => (
          <PostCard key={post._id} post={post} />
        ))}
        {!posts.length ? <p className="empty">Вы еще ничего не публиковали.</p> : null}
      </section>
    </div>
  );
}
