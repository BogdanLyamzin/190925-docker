import { Heart, MessageCircle, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addComment, deletePost, toggleLike } from '../store/postsSlice.js';
import Avatar from './Avatar.jsx';
import PostForm from './PostForm.jsx';

export default function PostCard({ post }) {
  const dispatch = useDispatch();
  const me = useSelector((state) => state.auth.user);
  const [comment, setComment] = useState('');
  const [editing, setEditing] = useState(false);
  const mine = post.author?._id === me?._id;
  const liked = post.likes?.some((id) => id === me?._id);

  const submitComment = (event) => {
    event.preventDefault();
    if (!comment.trim()) return;
    dispatch(addComment({ id: post._id, text: comment }));
    setComment('');
  };

  if (editing) {
    return <PostForm post={post} onDone={() => setEditing(false)} />;
  }

  return (
    <article className="panel overflow-hidden p-0">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <Avatar user={post.author} />
          <div>
            <p className="font-semibold">{post.author?.fullName}</p>
            <p className="text-sm text-neutral-500">@{post.author?.username}</p>
          </div>
        </div>
        {mine ? (
          <div className="flex gap-1">
            <button className="icon-btn" onClick={() => setEditing(true)} aria-label="Редактировать">
              <Pencil className="h-4 w-4" />
            </button>
            <button className="icon-btn" onClick={() => dispatch(deletePost(post._id))} aria-label="Удалить">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <MoreHorizontal className="h-5 w-5 text-neutral-400" />
        )}
      </div>

      {post.imageUrl ? (
        <img src={post.imageUrl} alt="" className="max-h-[620px] w-full bg-neutral-100 object-cover" />
      ) : null}

      <div className="space-y-3 px-4 py-4">
        <div className="flex items-center gap-4">
          <button onClick={() => dispatch(toggleLike(post._id))} className={liked ? 'action-liked' : 'action'}>
            <Heart className="h-5 w-5" fill={liked ? 'currentColor' : 'none'} />
            {post.likes?.length || 0}
          </button>
          <span className="action">
            <MessageCircle className="h-5 w-5" />
            {post.comments?.length || 0}
          </span>
        </div>
        <p className="whitespace-pre-wrap text-sm leading-6">{post.caption}</p>
        {post.tags?.length ? (
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span key={tag} className="tag">#{tag}</span>
            ))}
          </div>
        ) : null}

        <div className="space-y-2">
          {post.comments?.slice(-3).map((item) => (
            <p key={item._id} className="text-sm">
              <span className="font-semibold">@{item.user?.username}</span> {item.text}
            </p>
          ))}
        </div>

        <form onSubmit={submitComment} className="flex gap-2 border-t border-neutral-100 pt-3">
          <input
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            className="input h-10"
            placeholder="Комментарий"
          />
          <button className="btn-secondary">OK</button>
        </form>
      </div>
    </article>
  );
}
