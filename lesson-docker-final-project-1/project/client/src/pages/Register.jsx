import { Camera } from 'lucide-react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, Navigate } from 'react-router-dom';
import { register } from '../store/authSlice.js';

export default function Register() {
  const dispatch = useDispatch();
  const { token, error, status } = useSelector((state) => state.auth);
  const [form, setForm] = useState({ fullName: '', username: '', email: '', password: '' });

  if (token) return <Navigate to="/" replace />;

  const submit = (event) => {
    event.preventDefault();
    dispatch(register(form));
  };

  return (
    <main className="auth-screen">
      <section className="auth-card">
        <div className="mb-8 flex items-center justify-center gap-3">
          <Camera className="h-9 w-9 text-brand" />
          <h1 className="text-3xl font-black">InstaProject</h1>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <input className="input" placeholder="Имя" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
          <input className="input" placeholder="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
          <input className="input" placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <input className="input" placeholder="Пароль" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          {error ? <p className="error-text">{error}</p> : null}
          <button className="btn-primary w-full justify-center" disabled={status === 'loading'}>
            Создать аккаунт
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-neutral-600">
          Уже есть аккаунт? <Link className="link" to="/login">Войти</Link>
        </p>
      </section>
    </main>
  );
}
