'use client';

import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { Sun, Moon } from 'lucide-react';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-9 h-9 rounded-lg border border-cream-300 dark:border-charcoal-700 bg-cream-50 dark:bg-charcoal-800" />
    );
  }

  const isDark = theme === 'dark';

  return (
    <button
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-cream-300 dark:border-charcoal-700 bg-cream-50 dark:bg-charcoal-800/80 text-charcoal-600 dark:text-cream-200 hover:bg-cream-200 dark:hover:bg-charcoal-700 hover:border-cream-400 dark:hover:border-charcoal-600 hover:text-charcoal-900 dark:hover:text-white active:scale-95 transition-all shadow-xs"
      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      aria-label="Toggle theme"
    >
      {isDark ? (
        <Sun className="w-4 h-4 text-amber-400" />
      ) : (
        <Moon className="w-4 h-4 text-charcoal-600" />
      )}
    </button>
  );
}
