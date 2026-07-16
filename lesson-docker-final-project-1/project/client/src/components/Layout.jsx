import { Camera, Compass, LogOut, MessageCircle, Search, Settings, User, Users } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import Avatar from './Avatar.jsx';
import { logout } from '../store/authSlice.js';

const links = [
  { to: '/', label: 'Лента', icon: Camera },
  { to: '/explore', label: 'Поиск', icon: Search },
  { to: '/friends', label: 'Друзья', icon: Users },
  { to: '/chat', label: 'Чат', icon: MessageCircle },
  { to: '/profile', label: 'Профиль', icon: User },
  { to: '/settings', label: 'Настройки', icon: Settings }
];

export default function Layout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-paper text-ink">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-neutral-200 bg-white px-5 py-6 lg:block">
        <div className="mb-8 flex items-center gap-3">
          <Compass className="h-8 w-8 text-brand" />
          <span className="text-2xl font-black tracking-normal">InstaProject</span>
        </div>
        <nav className="space-y-2">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink key={link.to} to={link.to} className="nav-link">
                <Icon className="h-5 w-5" />
                {link.label}
              </NavLink>
            );
          })}
        </nav>
        <button onClick={handleLogout} className="nav-link absolute bottom-6 left-5 right-5">
          <LogOut className="h-5 w-5" />
          Выйти
        </button>
      </aside>

      <main className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-neutral-200 bg-white/90 px-4 backdrop-blur lg:px-8">
          <div className="flex items-center gap-3 lg:hidden">
            <Compass className="h-7 w-7 text-brand" />
            <span className="text-xl font-black">InstaProject</span>
          </div>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-3">
            <Avatar user={user} size="sm" />
            <span className="hidden text-sm font-semibold sm:block">@{user?.username}</span>
          </div>
        </header>

        <div className="mx-auto w-full max-w-6xl px-4 py-6 pb-24 lg:px-8">
          <Outlet />
        </div>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-6 border-t border-neutral-200 bg-white lg:hidden">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink key={link.to} to={link.to} className="mobile-link">
              <Icon className="h-5 w-5" />
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
