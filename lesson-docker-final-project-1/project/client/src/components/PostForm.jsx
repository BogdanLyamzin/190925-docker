import { Image, Send } from 'lucide-react';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { createPost, updatePost } from '../store/postsSlice.js';

export default function PostForm({ post, onDone }) {
  const dispatch = useDispatch();
  const [caption, setCaption] = useState(post?.caption || '');
  const [imageUrl, setImageUrl] = useState(post?.imageUrl || '');
  const [tags, setTags] = useState(post?.tags?.join(', ') || '');

  const submit = async (event) => {
    event.preventDefault();
    const values = { caption, imageUrl, tags };
    if (post) {
      await dispatch(updatePost({ id: post._id, values }));
      onDone?.();
    } else {
      await dispatch(createPost(values));
      setCaption('');
      setImageUrl('');
      setTags('');
    }
  };

  return (
    <form onSubmit={submit} className="panel space-y-3">
      <textarea
        value={caption}
        onChange={(event) => setCaption(event.target.value)}
        className="input min-h-24 resize-none"
        placeholder="Что нового?"
        required
      />
      <div className="grid gap-3 md:grid-cols-2">
        <label className="relative">
          <Image className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-neutral-400" />
          <input
            value={imageUrl}
            onChange={(event) => setImageUrl(event.target.value)}
            className="input pl-10"
            placeholder="URL изображения"
          />
        </label>
        <input value={tags} onChange={(event) => setTags(event.target.value)} className="input" placeholder="travel, food" />
      </div>
      <button className="btn-primary ml-auto">
        <Send className="h-4 w-4" />
        {post ? 'Сохранить' : 'Опубликовать'}
      </button>
    </form>
  );
}
