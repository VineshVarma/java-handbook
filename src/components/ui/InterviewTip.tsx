import React from 'react';
import { Target } from 'lucide-react';

interface InterviewTipProps {
  children: React.ReactNode;
}

export function InterviewTip({ children }: InterviewTipProps) {
  return (
    <div className="my-4 rounded-xl p-4 bg-amber-50/80 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-800/50 border-l-[3px] border-l-amber-500 dark:border-l-amber-400">
      <div className="flex items-center gap-1.5 text-[11px] font-sans font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1.5">
        <Target className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
        <span>Interview Question &amp; Takeaway</span>
      </div>
      <div className="text-[13px] leading-relaxed text-amber-950 dark:text-amber-100">
        {children}
      </div>
    </div>
  );
}
