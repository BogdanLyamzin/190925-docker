import { RefreshCw } from 'lucide-react';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import PostCard from '../components/PostCard.jsx';
import PostForm from '../components/PostForm.jsx';
import { fetchPosts } from '../store/postsSlice.js';

export default function Feed() {
  const dispatch = useDispatch();
  const { items, status } = useSelector((state) => state.posts);

  useEffect(() => {
    dispatch(fetchPosts());
  }, [dispatch]);

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,720px)_1fr]">
      <section className="space-y-5">
        <PostForm />
        <div className="flex items-center justify-between">
          <h1 className="section-title">Лента</h1>
          <button className="icon-btn" onClick={() => dispatch(fetchPosts())} aria-label="Обновить">
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
        {items.map((post) => (
          <PostCard key={post._id} post={post} />
        ))}
        {status !== 'loading' && !items.length ? <p className="empty">Постов пока нет.</p> : null}
      </section>
      <aside className="hidden xl:block">
        <div className="panel sticky top-24">
          <h2 className="mb-3 text-lg font-bold">Сегодня</h2>
          <p className="text-sm leading-6 text-neutral-600">Создайте пост, найдите друзей и начните переписку.</p>
        </div>
      </aside>
    </div>
  );
}
