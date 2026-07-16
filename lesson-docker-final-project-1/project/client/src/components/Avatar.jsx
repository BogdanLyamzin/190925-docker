export default function Avatar({ user, size = 'md' }) {
  const sizes = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-11 w-11 text-sm',
    lg: 'h-20 w-20 text-2xl'
  };

  if (user?.avatar) {
    return <img src={user.avatar} alt={user.username} className={`${sizes[size]} rounded-full object-cover`} />;
  }

  const initials = (user?.fullName || user?.username || '?')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className={`${sizes[size]} grid place-items-center rounded-full bg-ink text-white`}>
      {initials}
    </div>
  );
}
