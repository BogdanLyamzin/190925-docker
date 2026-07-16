import { Save } from 'lucide-react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateSettings } from '../store/authSlice.js';

export default function Settings() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    bio: user?.bio || '',
    avatar: user?.avatar || '',
    website: user?.website || '',
    location: user?.location || '',
    isPrivate: Boolean(user?.isPrivate)
  });

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  return (
    <form
      className="panel mx-auto max-w-2xl space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        dispatch(updateSettings(form));
      }}
    >
      <h1 className="section-title">Настройки профиля</h1>
      <input className="input" value={form.fullName} onChange={(e) => set('fullName', e.target.value)} placeholder="Имя" />
      <textarea className="input min-h-28 resize-none" value={form.bio} onChange={(e) => set('bio', e.target.value)} placeholder="О себе" />
      <input className="input" value={form.avatar} onChange={(e) => set('avatar', e.target.value)} placeholder="URL аватара" />
      <input className="input" value={form.website} onChange={(e) => set('website', e.target.value)} placeholder="Сайт" />
      <input className="input" value={form.location} onChange={(e) => set('location', e.target.value)} placeholder="Город" />
      <label className="flex items-center gap-3 rounded-lg border border-neutral-200 p-3">
        <input type="checkbox" checked={form.isPrivate} onChange={(e) => set('isPrivate', e.target.checked)} />
        <span className="font-semibold">Закрытый профиль</span>
      </label>
      <button className="btn-primary">
        <Save className="h-4 w-4" />
        Сохранить
      </button>
    </form>
  );
}
