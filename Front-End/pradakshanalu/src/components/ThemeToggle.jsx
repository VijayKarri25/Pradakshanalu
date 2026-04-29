import { useState, useCallback } from 'react';

export default function ThemeToggle({ className = '' }) {
  const [isDark, setIsDark] = useState(
    () => document.documentElement.classList.contains('dark')
  );

  const toggle = useCallback(() => {
    const next = !isDark;
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('pradakshanalu-theme', next ? 'dark' : 'light');
    setIsDark(next);
  }, [isDark]);

  return (
    <button
      onClick={toggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`relative w-14 h-7 rounded-full transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 ${
        isDark ? 'bg-amber-900/60' : 'bg-amber-200'
      } ${className}`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-6 h-6 rounded-full flex items-center justify-center text-xs transition-all duration-300 shadow-md ${
          isDark
            ? 'translate-x-7 bg-indigo-900 text-amber-300'
            : 'translate-x-0 bg-amber-400 text-orange-800'
        }`}
      >
        {isDark ? '🌙' : '☀️'}
      </span>
    </button>
  );
}