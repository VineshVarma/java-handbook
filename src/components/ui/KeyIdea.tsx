import React from 'react';
import { Lightbulb } from 'lucide-react';

interface KeyIdeaProps {
  children: React.ReactNode;
}

export function KeyIdea({ children }: KeyIdeaProps) {
  return (
    <div className="my-4 rounded-xl p-4 bg-brand-50/75 dark:bg-brand-950/30 border border-brand-200/80 dark:border-brand-800/50 border-l-[3px] border-l-brand-600 dark:border-l-brand-400">
      <div className="flex items-center gap-1.5 text-[11px] font-sans font-bold uppercase tracking-wider text-brand-800 dark:text-brand-300 mb-1.5">
        <Lightbulb className="w-3.5 h-3.5 text-brand-700 dark:text-brand-400" />
        <span>Key Idea</span>
      </div>
      <div className="text-[13px] leading-relaxed text-brand-950 dark:text-brand-100">
        {children}
      </div>
    </div>
  );
}
