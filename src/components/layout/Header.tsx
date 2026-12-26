'use client';

import React from 'react';
import { Coffee, Search, Menu, X, BookOpen, Target, FileText } from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

interface HeaderProps {
  onSearchOpen: () => void;
  onMenuToggle: () => void;
  isMenuOpen: boolean;
  onShowToast: (msg: string) => void;
}

export function Header({
  onSearchOpen,
  onMenuToggle,
  isMenuOpen,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-[45] w-full h-14 bg-cream-50/85 dark:bg-charcoal-900/85 backdrop-blur-lg border-b border-cream-300/90 dark:border-charcoal-700/90 px-3 sm:px-4 flex items-center justify-between gap-2 transition-colors">
      {/* Left: Mobile hamburger + Brand */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          onClick={onMenuToggle}
          className="lg:hidden flex-shrink-0 p-2 rounded-lg text-charcoal-600 dark:text-cream-300 hover:bg-cream-200 dark:hover:bg-charcoal-800 hover:text-charcoal-900 dark:hover:text-cream-50 active:scale-95 transition-all"
          aria-expanded={isMenuOpen}
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          data-testid="mobile-menu-toggle"
        >
          {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        <a
          href="/"
          className="flex items-center gap-2.5 text-charcoal-900 dark:text-cream-50 group min-w-0 rounded-lg pr-1"
        >
          <div className="w-8 h-8 flex-shrink-0 rounded-lg bg-gradient-to-br from-brand-600 to-brand-700 dark:from-brand-500 dark:to-brand-700 text-white flex items-center justify-center shadow-sm ring-1 ring-inset ring-white/15 group-hover:shadow-md group-hover:scale-[1.03] group-active:scale-95 transition-all">
            <Coffee className="w-4 h-4" />
          </div>
          <div className="flex flex-col min-w-0 leading-none">
            <span className="font-sans font-bold text-[15px] tracking-tight whitespace-nowrap text-charcoal-900 dark:text-cream-50">
              Java Handbook
            </span>
            <span className="hidden sm:block text-[10px] font-medium text-charcoal-400 dark:text-cream-500 mt-0.5 tracking-wide">
              Interactive Architecture Guide
            </span>
          </div>
        </a>
      </div>

      {/* Center: Primary Navigation Pill */}
      <nav
        aria-label="Primary"
        className="hidden lg:flex items-center gap-1 bg-cream-200/80 dark:bg-charcoal-800/90 p-1 rounded-xl border border-cream-300/80 dark:border-charcoal-700 text-xs font-medium"
      >
        <button
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-brand-700 dark:bg-brand-600 text-white shadow-xs font-semibold whitespace-nowrap transition-all hover:bg-brand-800 dark:hover:bg-brand-500 active:scale-[0.98]"
          data-testid="tab-learn"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Learn</span>
        </button>

        <button
          disabled
          aria-disabled="true"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-charcoal-500/60 dark:text-cream-500/50 cursor-not-allowed select-none whitespace-nowrap"
          data-testid="tab-practice"
        >
          <Target className="w-3.5 h-3.5 opacity-70" />
          <span>Practice</span>
          <span className="text-[9px] font-mono font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded-md bg-cream-300/70 dark:bg-charcoal-700/70 text-charcoal-500 dark:text-cream-500">
            Soon
          </span>
        </button>

        <button
          disabled
          aria-disabled="true"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-charcoal-500/60 dark:text-cream-500/50 cursor-not-allowed select-none whitespace-nowrap"
          data-testid="tab-cheatsheets"
        >
          <FileText className="w-3.5 h-3.5 opacity-70" />
          <span>Cheatsheets</span>
          <span className="text-[9px] font-mono font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded-md bg-cream-300/70 dark:bg-charcoal-700/70 text-charcoal-500 dark:text-cream-500">
            Soon
          </span>
        </button>
      </nav>

      {/* Right: Search + Theme Toggle */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <button
          onClick={onSearchOpen}
          className="group flex items-center gap-2.5 h-9 px-3 rounded-lg border border-cream-300 dark:border-charcoal-700 bg-cream-50 dark:bg-charcoal-800/80 text-charcoal-500 dark:text-cream-500 text-xs whitespace-nowrap hover:border-brand-500/50 dark:hover:border-brand-400/50 hover:text-charcoal-800 dark:hover:text-cream-100 hover:bg-cream-100 dark:hover:bg-charcoal-800 active:scale-[0.98] transition-all shadow-xs"
          data-testid="search-button"
          aria-label="Search lessons"
        >
          <Search className="w-3.5 h-3.5 text-charcoal-400 dark:text-cream-500 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors" />
          <span className="hidden lg:inline font-medium">Search lessons…</span>
          <kbd className="hidden lg:inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-mono font-medium bg-cream-200 dark:bg-charcoal-700 text-charcoal-500 dark:text-cream-300 border border-cream-300/80 dark:border-charcoal-600/80">
            ⌘K
          </kbd>
        </button>

        <div className="flex-shrink-0">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
