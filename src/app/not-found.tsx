import Link from 'next/link';
import { Coffee, ArrowLeft } from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

export default function NotFound() {
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center bg-cream-100 dark:bg-charcoal-950 text-charcoal-900 dark:text-cream-100 px-6">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md rounded-2xl bg-cream-50 dark:bg-charcoal-900 border border-cream-300 dark:border-charcoal-700 shadow-soft p-8 sm:p-10 flex flex-col items-center text-center">
        {/* Brand Icon */}
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-600 to-brand-700 text-white flex items-center justify-center shadow-sm ring-1 ring-inset ring-white/20 mb-6">
          <Coffee className="w-7 h-7" />
        </div>

        {/* 404 Heading */}
        <h1 className="text-5xl sm:text-6xl font-mono font-bold tracking-tight text-charcoal-900 dark:text-cream-50 mb-2">
          404
        </h1>
        <p className="text-base font-sans font-semibold text-charcoal-700 dark:text-cream-200 mb-2">
          Page Not Found
        </p>
        <p className="text-sm text-charcoal-500 dark:text-cream-500 mb-7 leading-relaxed">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
          Let&apos;s get you back to learning Java.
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

      {/* Decorative Bottom Text */}
      <p className="mt-8 text-xs font-sans font-medium text-charcoal-400 dark:text-cream-500">
        Java Handbook · Interactive Architecture &amp; JVM Guide
      </p>
    </div>
  );
}
