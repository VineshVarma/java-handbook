import React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'outline';
  children: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}

export function Badge({
  variant = 'default',
  children,
  icon,
  className,
}: BadgeProps) {
  const variantStyles = {
    default:
      'bg-cream-200 text-charcoal-600 border-cream-300 dark:bg-charcoal-800 dark:text-cream-300 dark:border-charcoal-700',
    success:
      'bg-brand-50 text-brand-800 border-brand-200 dark:bg-brand-950/50 dark:text-brand-300 dark:border-brand-800/60',
    warning:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60',
    danger:
      'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60',
    info:
      'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800/60',
    outline:
      'bg-cream-50/70 text-charcoal-600 border-cream-300 dark:bg-charcoal-800/50 dark:text-cream-300 dark:border-charcoal-700',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-sans tracking-tight font-semibold border transition-colors capitalize',
        variantStyles[variant],
        className
      )}
    >
      {icon && <span className="flex-shrink-0 opacity-85">{icon}</span>}
      {children}
    </span>
  );
}
