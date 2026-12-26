import Link from 'next/link';
import { Coffee, ArrowLeft, Target, Bell } from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

export const metadata = {
  title: 'Practice · Coming Soon | Java Handbook',
  description: 'Interactive Java practice exercises are coming soon to the Java Handbook.',
};

export default function PracticePage() {
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center bg-cream-100 dark:bg-charcoal-950 text-charcoal-900 dark:text-cream-100 px-6">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md rounded-2xl bg-cream-50 dark:bg-charcoal-900 border border-cream-300 dark:border-charcoal-700 shadow-soft p-8 sm:p-10 flex flex-col items-center text-center">
        {/* Icon */}
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 text-white flex items-center justify-center shadow-sm ring-1 ring-inset ring-white/20 mb-6">
          <Target className="w-7 h-7" />
        </div>

        {/* Coming Soon Badge */}
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 text-[11px] font-sans font-bold uppercase tracking-wider mb-4 border border-amber-200 dark:border-amber-800/60">
          <Bell className="w-3 h-3" />
          Coming Soon
        </span>

        {/* Heading */}
        <h1 className="text-2xl sm:text-3xl font-sans font-bold tracking-tight text-charcoal-900 dark:text-cream-50 mb-2.5">
          Practice Exercises
        </h1>
        <p className="text-sm text-charcoal-500 dark:text-cream-500 mb-7 leading-relaxed">
          Interactive coding challenges covering JVM internals, concurrency patterns,
          Spring Boot architecture, and more. We&apos;re building something great.
        </p>

        {/* Back to Curriculum */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 dark:bg-brand-600 dark:hover:bg-brand-500 text-white font-sans text-sm font-semibold shadow-sm hover:shadow-md transition-all active:scale-[0.97]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Curriculum</span>
        </Link>
      </div>

      {/* Footer Mark */}
      <div className="mt-8 flex items-center gap-2 text-xs font-sans font-medium text-charcoal-400 dark:text-cream-500">
        <Coffee className="w-3.5 h-3.5 text-brand-700 dark:text-brand-400" />
        <span>Java Handbook</span>
      </div>
    </div>
  );
}
