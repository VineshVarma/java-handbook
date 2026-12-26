'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Search, X, BookOpen, Layers, Sparkles, CornerDownLeft } from 'lucide-react';
import { Lesson } from '@/lib/types';
import { AnimatePresence, motion } from 'framer-motion';

interface SearchDialogProps {
  isOpen: boolean;
  onClose: () => void;
  lessons: Lesson[];
  onNavigate: (lessonSlug: string, stepIndex: number) => void;
}

interface SearchResult {
  category: 'Lessons' | 'Steps' | 'Concepts';
  lessonSlug: string;
  lessonTitle: string;
  stepIndex: number;
  title: string;
  subtitle?: string;
  tag?: string;
}

export function SearchDialog({
  isOpen,
  onClose,
  lessons,
  onNavigate,
}: SearchDialogProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  // Keep keyboard-highlighted result scrolled into view
  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(
      `[data-result-index="${selectedIndex}"]`
    );
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex, isOpen]);

  const results = useMemo(() => {
    if (!query.trim()) {
      return lessons.slice(0, 6).map((l) => ({
        category: 'Lessons' as const,
        lessonSlug: l.slug,
        lessonTitle: l.title,
        stepIndex: 0,
        title: l.title,
        subtitle: l.subtitle,
        tag: l.difficulty,
      }));
    }

    const q = query.toLowerCase();
    const scoredList: { item: SearchResult; score: number }[] = [];

    lessons.forEach((l) => {
      let lessonScore = 0;
      const titleLower = l.title.toLowerCase();
      const subtitleLower = l.subtitle.toLowerCase();
      const moduleLower = l.moduleTitle.toLowerCase();
      const matchesYoullLearn = (l.youllLearn || []).some((y) =>
        y.toLowerCase().includes(q)
      );

      if (titleLower === q) lessonScore += 100;
      else if (titleLower.startsWith(q)) lessonScore += 80;
      else if (titleLower.includes(q)) lessonScore += 60;
      if (subtitleLower.includes(q)) lessonScore += 30;
      if (moduleLower.includes(q)) lessonScore += 20;
      if (matchesYoullLearn) lessonScore += 25;

      if (lessonScore > 0) {
        scoredList.push({
          item: {
            category: 'Lessons',
            lessonSlug: l.slug,
            lessonTitle: l.title,
            stepIndex: 0,
            title: l.title,
            subtitle: `${l.moduleTitle} · ${l.duration}`,
            tag: l.difficulty,
          },
          score: lessonScore,
        });
      }

      l.steps.forEach((s, idx) => {
        let stepScore = 0;
        const stepTitleLower = s.title.toLowerCase();
        const stepSubtitleLower = (s.subtitle || '').toLowerCase();
        const stepContentLower = (s.content || '').toLowerCase();
        const stepKeyIdeaLower = (s.keyIdea || '').toLowerCase();
        const stepInterviewLower = (s.interviewTip || '').toLowerCase();
        const codeTitleLower = (s.codeExample?.title || '').toLowerCase();
        const codeBodyLower = (s.codeExample?.code || '').toLowerCase();

        if (stepTitleLower === q) stepScore += 90;
        else if (stepTitleLower.startsWith(q)) stepScore += 70;
        else if (stepTitleLower.includes(q)) stepScore += 50;
        if (stepKeyIdeaLower.includes(q)) stepScore += 45;
        if (stepSubtitleLower.includes(q)) stepScore += 25;
        if (stepInterviewLower.includes(q)) stepScore += 25;
        if (codeTitleLower.includes(q)) stepScore += 25;
        if (codeBodyLower.includes(q)) stepScore += 15;
        if (stepContentLower.includes(q)) stepScore += 10;

        if (stepScore > 0) {
          const isConcept =
            s.type === 'concept' ||
            (stepKeyIdeaLower.includes(q) && !stepTitleLower.includes(q));

          scoredList.push({
            item: {
              category: isConcept ? 'Concepts' : 'Steps',
              lessonSlug: l.slug,
              lessonTitle: l.title,
              stepIndex: idx,
              title: s.title,
              subtitle: `${l.title} · Step ${idx + 1}`,
              tag: s.type,
            },
            score: stepScore,
          });
        }
      });
    });

    return scoredList
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.item)
      .slice(0, 15);
  }, [query, lessons]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % Math.max(1, results.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev === 0 ? Math.max(0, results.length - 1) : prev - 1
        );
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const selected = results[selectedIndex];
        if (selected) {
          onNavigate(selected.lessonSlug, selected.stepIndex);
          onClose();
        }
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, results, selectedIndex, onNavigate, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-charcoal-950/60 backdrop-blur-[3px]"
          role="dialog"
          aria-modal="true"
          aria-label="Search lessons and concepts"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-cream-50 dark:bg-charcoal-900 rounded-2xl shadow-elevated border border-cream-300 dark:border-charcoal-700 overflow-hidden flex flex-col max-h-[74vh]"
          >
            {/* Header / Input */}
            <div className="flex items-center px-4 py-3.5 border-b border-cream-300 dark:border-charcoal-700 gap-3 bg-cream-50 dark:bg-charcoal-900">
              <Search className="w-4 h-4 text-brand-600 dark:text-brand-400 flex-shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                placeholder="Search lessons, JVM concepts, steps (e.g. Virtual Threads, G1 GC)…"
                className="flex-1 bg-transparent border-none outline-none focus-visible:outline-none text-[15px] sm:text-sm text-charcoal-900 dark:text-cream-50 placeholder:text-charcoal-400 dark:placeholder:text-cream-500"
              />
              {query && (
                <button
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  className="text-[11px] font-sans font-medium text-charcoal-400 hover:text-charcoal-700 dark:hover:text-cream-200 px-1.5 py-0.5 rounded transition-colors"
                >
                  Clear
                </button>
              )}
              <button
                onClick={onClose}
                aria-label="Close search"
                className="p-1.5 rounded-lg text-charcoal-400 hover:text-charcoal-700 dark:hover:text-cream-100 hover:bg-cream-200 dark:hover:bg-charcoal-800 active:scale-95 transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Section label */}
            <div className="px-4 pt-2.5 pb-1 text-[10.5px] font-sans font-bold uppercase tracking-wider text-charcoal-400 dark:text-cream-500">
              {query.trim() ? `${results.length} matching results` : 'Suggested lessons'}
            </div>

            {/* Results list */}
            <div ref={listRef} className="overflow-y-auto px-2 pb-2 space-y-0.5">
              {results.length === 0 ? (
                <div className="py-12 text-center space-y-1">
                  <p className="text-sm font-medium text-charcoal-700 dark:text-cream-200">
                    No results found for &ldquo;{query}&rdquo;
                  </p>
                  <p className="text-xs text-charcoal-400 dark:text-cream-500">
                    Try searching for a concept like <span className="font-mono">Stream</span>, <span className="font-mono">Heap</span>, or <span className="font-mono">OAuth</span>.
                  </p>
                </div>
              ) : (
                results.map((res, index) => {
                  const isSelected = index === selectedIndex;
                  return (
                    <button
                      type="button"
                      key={`${res.lessonSlug}-${res.stepIndex}-${index}`}
                      data-result-index={index}
                      onClick={() => {
                        onNavigate(res.lessonSlug, res.stepIndex);
                        onClose();
                      }}
                      onMouseEnter={() => setSelectedIndex(index)}
                      data-testid="search-result-item"
                      className={`w-full text-left flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-brand-50 dark:bg-brand-950/50 text-charcoal-900 dark:text-cream-50 ring-1 ring-inset ring-brand-200 dark:ring-brand-800/70'
                          : 'text-charcoal-700 dark:text-cream-300 hover:bg-cream-200/60 dark:hover:bg-charcoal-800/70'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`p-2 rounded-lg flex-shrink-0 transition-colors ${
                            isSelected
                              ? 'bg-brand-700 dark:bg-brand-600 text-white'
                              : 'bg-cream-200 dark:bg-charcoal-800 text-charcoal-500 dark:text-cream-400'
                          }`}
                        >
                          {res.category === 'Lessons' && <BookOpen className="w-4 h-4" />}
                          {res.category === 'Steps' && <Layers className="w-4 h-4" />}
                          {res.category === 'Concepts' && <Sparkles className="w-4 h-4" />}
                        </div>
                        <div className="truncate">
                          <div className="font-semibold text-[13.5px] truncate text-charcoal-900 dark:text-cream-50">
                            {res.title}
                          </div>
                          {res.subtitle && (
                            <div className="text-xs text-charcoal-500 dark:text-cream-500 truncate mt-0.5">
                              {res.subtitle}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                        {res.tag && (
                          <span className="text-[10.5px] font-sans font-semibold px-2 py-0.5 rounded-full bg-cream-200 dark:bg-charcoal-800 text-charcoal-600 dark:text-cream-300 border border-cream-300/70 dark:border-charcoal-700 capitalize">
                            {res.tag}
                          </span>
                        )}
                        {isSelected && (
                          <CornerDownLeft className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Footer keyboard hints */}
            <div className="px-4 py-2.5 bg-cream-100 dark:bg-charcoal-950/60 border-t border-cream-300 dark:border-charcoal-700 text-[11px] font-sans text-charcoal-500 dark:text-cream-500 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded font-mono text-[10px] bg-cream-200 dark:bg-charcoal-800 border border-cream-300 dark:border-charcoal-700">↑↓</kbd>
                  navigate
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded font-mono text-[10px] bg-cream-200 dark:bg-charcoal-800 border border-cream-300 dark:border-charcoal-700">↵</kbd>
                  select
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded font-mono text-[10px] bg-cream-200 dark:bg-charcoal-800 border border-cream-300 dark:border-charcoal-700">esc</kbd>
                  close
                </span>
              </div>
              <span className="text-brand-700 dark:text-brand-400 font-semibold">
                Java Handbook
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
