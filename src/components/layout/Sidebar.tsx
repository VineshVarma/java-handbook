'use client';

import React, { useState, useEffect } from 'react';
import { Module } from '@/lib/types';
import {
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface SidebarProps {
  modules: Module[];
  currentLessonSlug: string;
  onLessonSelect: (slug: string) => void;
  isOpen: boolean;
  onClose: () => void;
  isLessonComplete: (slug: string) => boolean;
  completedLessonsCount: number;
  totalLessonsCount: number;
}

export function Sidebar({
  modules,
  currentLessonSlug,
  onLessonSelect,
  isOpen,
  onClose,
  isLessonComplete,
  completedLessonsCount,
  totalLessonsCount,
}: SidebarProps) {
  const activeModule = modules.find((m) =>
    m.lessons.some((l) => l.slug === currentLessonSlug)
  );

  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>(
    () => {
      const initial: Record<string, boolean> = {};
      modules.forEach((m) => {
        initial[m.id] = m.id === (activeModule?.id || modules[0]?.id);
      });
      return initial;
    }
  );

  // Auto-expand the module containing the active lesson when navigating via search or Next Step
  useEffect(() => {
    if (activeModule?.id) {
      setExpandedModules((prev) =>
        prev[activeModule.id] ? prev : { ...prev, [activeModule.id]: true }
      );
    }
  }, [activeModule?.id]);

  const toggleModule = (id: string) => {
    setExpandedModules((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const progressPercent =
    totalLessonsCount > 0
      ? Math.round((completedLessonsCount / totalLessonsCount) * 100)
      : 0;

  return (
    <>
      {/* Mobile backdrop — z-index below header (z-[45]) but above content */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-[42] bg-charcoal-950/55 backdrop-blur-[2px] lg:hidden"
            onClick={onClose}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <aside
        aria-label="Curriculum sidebar"
        className={`fixed top-14 bottom-0 left-0 z-[43] w-72 bg-cream-200/75 dark:bg-charcoal-900 border-r border-cream-300 dark:border-charcoal-700 flex flex-col transition-transform duration-200 ease-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0 shadow-elevated' : '-translate-x-full'
        }`}
      >
        {/* Course Header */}
        <div className="px-4 py-3.5 border-b border-cream-300/90 dark:border-charcoal-700/90 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[11px] font-sans font-bold uppercase tracking-wider text-charcoal-600 dark:text-cream-400">
            <BookOpen className="w-3.5 h-3.5 text-brand-700 dark:text-brand-400" />
            <span>Curriculum</span>
          </div>
          <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded-full bg-cream-300/60 dark:bg-charcoal-800 text-charcoal-600 dark:text-cream-400">
            {totalLessonsCount} lessons
          </span>
        </div>

        {/* Modules Accordion List */}
        <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-2 text-[13px]">
          {modules.map((mod) => {
            const isExpanded = expandedModules[mod.id] ?? true;
            const hasActiveLesson = mod.lessons.some(
              (l) => l.slug === currentLessonSlug
            );
            const completedInModule = mod.lessons.filter((l) =>
              isLessonComplete(l.slug)
            ).length;
            const modulePct =
              mod.lessons.length > 0
                ? Math.round((completedInModule / mod.lessons.length) * 100)
                : 0;

            return (
              <div
                key={mod.id}
                className="rounded-xl overflow-hidden transition-colors"
              >
                {/* Module title header */}
                <button
                  onClick={() => toggleModule(mod.id)}
                  aria-expanded={isExpanded}
                  className={`w-full flex flex-col gap-1.5 px-2.5 py-2 rounded-lg text-left transition-colors group ${
                    hasActiveLesson
                      ? 'bg-cream-50/90 dark:bg-charcoal-800/80 text-charcoal-900 dark:text-cream-50'
                      : 'text-charcoal-600 dark:text-cream-400 hover:bg-cream-300/45 dark:hover:bg-charcoal-800/60 hover:text-charcoal-900 dark:hover:text-cream-100'
                  }`}
                >
                  <div className="flex items-center justify-between w-full gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {isExpanded ? (
                        <ChevronDown className="w-3.5 h-3.5 text-charcoal-400 dark:text-cream-500 flex-shrink-0 transition-transform" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 text-charcoal-400 dark:text-cream-500 flex-shrink-0 transition-transform" />
                      )}
                      <span className="truncate font-semibold text-xs tracking-tight">
                        {mod.title}
                      </span>
                    </div>

                    <span
                      className={`font-mono text-[10px] font-semibold flex-shrink-0 ${
                        completedInModule === mod.lessons.length && mod.lessons.length > 0
                          ? 'text-brand-700 dark:text-brand-400'
                          : 'text-charcoal-400 dark:text-cream-500'
                      }`}
                    >
                      {completedInModule}/{mod.lessons.length}
                    </span>
                  </div>

                  {/* Subtle module progress track */}
                  <div className="w-full h-[2px] rounded-full bg-cream-300/70 dark:bg-charcoal-700/80 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-brand-600 dark:bg-brand-400 transition-all duration-300"
                      style={{ width: `${modulePct}%` }}
                    />
                  </div>
                </button>

                {/* Lessons in module */}
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="pt-1 pb-1.5 pl-3 pr-0.5 space-y-0.5 border-l border-cream-300 dark:border-charcoal-700 ml-4 my-1">
                        {mod.lessons.map((lesson) => {
                          const isActive = lesson.slug === currentLessonSlug;
                          const isDone = isLessonComplete(lesson.slug);

                          return (
                            <button
                              key={lesson.slug}
                              onClick={() => {
                                onLessonSelect(lesson.slug);
                                onClose();
                              }}
                              title={lesson.title}
                              aria-current={isActive ? 'page' : undefined}
                              className={`relative w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left text-[12.5px] transition-all active:scale-[0.99] ${
                                isActive
                                  ? 'bg-brand-700 dark:bg-brand-600 text-white font-semibold shadow-xs'
                                  : 'text-charcoal-600 dark:text-cream-400 hover:bg-cream-50/90 dark:hover:bg-charcoal-800 hover:text-charcoal-900 dark:hover:text-cream-100'
                              }`}
                            >
                              <span className="truncate pr-2 leading-snug">
                                {lesson.title}
                              </span>

                              {isDone ? (
                                <CheckCircle2
                                  className={`w-3.5 h-3.5 flex-shrink-0 ${
                                    isActive
                                      ? 'text-brand-100'
                                      : 'text-brand-600 dark:text-brand-400'
                                  }`}
                                />
                              ) : isActive ? (
                                <span className="w-1.5 h-1.5 rounded-full bg-white flex-shrink-0" />
                              ) : null}
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Bottom Progress Bar */}
        <div className="p-4 border-t border-cream-300/90 dark:border-charcoal-700/90 bg-cream-50/70 dark:bg-charcoal-900">
          <div className="flex items-center justify-between text-[11px] font-sans text-charcoal-600 dark:text-cream-300 mb-2">
            <span className="font-semibold uppercase tracking-wider text-charcoal-500 dark:text-cream-400">
              Progress
            </span>
            <span className="font-mono font-bold text-charcoal-800 dark:text-cream-100">
              {completedLessonsCount} / {totalLessonsCount} ({progressPercent}%)
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-cream-300/80 dark:bg-charcoal-700 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-brand-600 to-brand-500 dark:from-brand-500 dark:to-brand-400 transition-all duration-500 ease-out rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-[10.5px] font-sans text-charcoal-400 dark:text-cream-500 mt-1.5 block">
            Saved locally in your browser
          </span>
        </div>
      </aside>
    </>
  );
}
