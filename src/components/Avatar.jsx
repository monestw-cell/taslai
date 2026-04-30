// Shared Avatar component — shows profile image or colored initials
export default function Avatar({ name = '', image = null, size = 'md' }) {
  const initials = name.trim().slice(0, 2) || '؟';
  const colors = [
    'bg-purple-600', 'bg-blue-600', 'bg-green-600',
    'bg-orange-500', 'bg-pink-600', 'bg-teal-600',
    'bg-red-600', 'bg-indigo-600',
  ];
  const colorIndex = name ? name.charCodeAt(0) % colors.length : 0;

  const sizeClass = {
    sm: 'w-9 h-9 text-sm',
    md: 'w-11 h-11 text-base',
    lg: 'w-16 h-16 text-xl',
  }[size] || 'w-11 h-11 text-base';

  if (image) {
    return (
      <img
        src={image}
        alt={name}
        className={`${sizeClass} rounded-2xl object-cover shrink-0`}
      />
    );
  }

  return (
    <div className={`${sizeClass} ${colors[colorIndex]} rounded-2xl flex items-center justify-center font-black text-white shrink-0`}>
      {initials}
    </div>
  );
}