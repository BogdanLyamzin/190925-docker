import { Camera } from 'lucide-react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, Navigate } from 'react-router-dom';
import { login } from '../store/authSlice.js';

export default function Login() {
  const dispatch = useDispatch();
  const { token, error, status } = useSelector((state) => state.auth);
  const [form, setForm] = useState({ login: '', password: '' });

  if (token) return <Navigate to="/" replace />;

  const submit = (event) => {
    event.preventDefault();
    dispatch(login(form));
  };

  return (
    <main className="auth-screen">
      <section className="auth-card">
        <div className="mb-8 flex items-center justify-center gap-3">
          <Camera className="h-9 w-9 text-brand" />
          <h1 className="text-3xl font-black">InstaProject</h1>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <input
            className="input"
            placeholder="Email или username"
            value={form.login}
            onChange={(event) => setForm({ ...form, login: event.target.value })}
            required
          />
          <input
            className="input"
            placeholder="Пароль"
            type="password"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
            required
          />
          {error ? <p className="error-text">{error}</p> : null}
          <button className="btn-primary w-full justify-center" disabled={status === 'loading'}>
            Войти
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-neutral-600">
          Нет аккаунта? <Link className="link" to="/register">Зарегистрироваться</Link>
        </p>
      </section>
    </main>
  );
}
