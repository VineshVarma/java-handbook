'use client';

import React, { useEffect, useRef } from 'react';
import { LessonStep } from '@/lib/types';
import { Check } from 'lucide-react';

interface StepProgressProps {
  steps: LessonStep[];
  currentStepIndex: number;
  onStepClick: (index: number) => void;
  completedStepIndices: number[];
}

export function StepProgress({
  steps,
  currentStepIndex,
  onStepClick,
  completedStepIndices,
}: StepProgressProps) {
  const activeStepRef = useRef<HTMLButtonElement | null>(null);

  // Smoothly keep the current step pill visible inside the horizontal rail
  useEffect(() => {
    activeStepRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center',
    });
  }, [currentStepIndex]);

  const progressPct =
    steps.length > 0 ? Math.round(((currentStepIndex + 1) / steps.length) * 100) : 0;

  return (
    <div className="w-full pt-2.5 pb-2.5 px-4 sm:px-5 border-t border-cream-300 dark:border-charcoal-700 bg-cream-50/90 dark:bg-charcoal-900/90 backdrop-blur-md flex flex-col gap-2">
      <div className="flex items-center justify-between text-[11px] gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="font-sans font-bold uppercase tracking-wider text-charcoal-600 dark:text-cream-400">
            In this lesson
          </span>
          <div className="hidden sm:block w-20 h-1.5 rounded-full bg-cream-300/80 dark:bg-charcoal-700 overflow-hidden">
            <div
              className="h-full rounded-full bg-brand-600 dark:bg-brand-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
        <span className="font-mono font-medium text-charcoal-500 dark:text-cream-400 flex-shrink-0">
          Step {currentStepIndex + 1} of {steps.length}
        </span>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 scrollbar-none">
        {steps.map((step, idx) => {
          const isCurrent = idx === currentStepIndex;
          const isDone = completedStepIndices.includes(idx);

          return (
            <React.Fragment key={step.id || idx}>
              <button
                ref={isCurrent ? activeStepRef : null}
                onClick={() => onStepClick(idx)}
                aria-current={isCurrent ? 'step' : undefined}
                className={`group flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11.5px] font-sans transition-all flex-shrink-0 border active:scale-[0.97] ${
                  isCurrent
                    ? 'bg-brand-700 dark:bg-brand-600 text-white border-brand-700 dark:border-brand-500 font-semibold shadow-xs ring-2 ring-brand-500/20'
                    : isDone
                    ? 'bg-brand-50 text-brand-800 border-brand-200 dark:bg-brand-950/50 dark:text-brand-300 dark:border-brand-800/70 hover:bg-brand-100/80 dark:hover:bg-brand-900/50 font-medium'
                    : 'bg-cream-100 text-charcoal-600 border-cream-300 dark:bg-charcoal-800 dark:text-cream-400 dark:border-charcoal-700 hover:border-cream-400 dark:hover:border-charcoal-600 hover:text-charcoal-900 dark:hover:text-cream-100'
                }`}
                title={step.title}
              >
                <span
                  className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-mono font-bold transition-colors ${
                    isCurrent
                      ? 'bg-white text-brand-800'
                      : isDone
                      ? 'bg-brand-600 dark:bg-brand-500 text-white'
                      : 'bg-cream-200 dark:bg-charcoal-700 text-charcoal-600 dark:text-cream-300 group-hover:bg-cream-300 dark:group-hover:bg-charcoal-600'
                  }`}
                >
                  {isDone && !isCurrent ? <Check className="w-2.5 h-2.5" strokeWidth={3} /> : idx + 1}
                </span>
                <span className="whitespace-nowrap">{step.title}</span>
              </button>

              {idx < steps.length - 1 && (
                <div
                  aria-hidden="true"
                  className={`h-[2px] w-3 flex-shrink-0 rounded-full transition-colors ${
                    isDone || idx < currentStepIndex
                      ? 'bg-brand-500/70 dark:bg-brand-400/70'
                      : 'bg-cream-300 dark:bg-charcoal-700'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
