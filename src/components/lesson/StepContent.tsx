'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { LessonStep, StepType } from '@/lib/types';
import { ArrowLeft, ArrowRight, CheckCircle2, AlertTriangle, Terminal, HelpCircle, Check, Copy, RotateCcw, XCircle } from 'lucide-react';
import { allLessons } from '@/data/lessons';
import { Badge } from '@/components/ui/Badge';
import { KeyIdea } from '@/components/ui/KeyIdea';
import { InterviewTip } from '@/components/ui/InterviewTip';
import { CodeBlock } from '@/components/ui/CodeBlock';

interface StepContentProps {
  step: LessonStep;
  stepIndex: number;
  totalSteps: number;
  onNext: () => void;
  onPrev: () => void;
  hasNext: boolean;
  hasPrev: boolean;
  nextStepTitle?: string;
  youllLearn: string[];
  isCourseComplete?: boolean;
  onCompleteCourse?: () => void;
}

const typeBadgeVariants: Record<StepType, 'default' | 'success' | 'warning' | 'danger' | 'info'> = {
  problem: 'danger',
  concept: 'info',
  solution: 'success',
  insight: 'warning',
  'trade-off': 'warning',
  recap: 'default',
};

interface BlockItem {
  text: string;
  children?: BlockList[];
}

interface BlockList {
  type: 'list';
  ordered: boolean;
  items: BlockItem[];
}

interface BlockParagraph {
  type: 'p';
  content: string;
}

type ContentBlock = BlockParagraph | BlockList;

// Parses markdown into structured blocks: paragraphs, bullet lists (ul), and numbered lists (ol)
function parseMarkdownBlocks(text: string): ContentBlock[] {
  const lines = text.split('\n');
  const blocks: ContentBlock[] = [];
  let i = 0;
  const n = lines.length;

  while (i < n) {
    const line = lines[i];
    const stripped = line.trim();

    if (!stripped) {
      i++;
      continue;
    }

    // Check if line begins a list item: `- `, `* `, or `1. `, `2. ` etc.
    const listMatch = line.match(/^(\s*)([-*]|\d+\.)\s+(.*)$/);

    if (listMatch) {
      const indent = listMatch[1];
      const marker = listMatch[2];
      const isOrdered = marker.endsWith('.');
      const listBlock: BlockList = {
        type: 'list',
        ordered: isOrdered,
        items: [],
      };

      while (i < n) {
        const currLine = lines[i];
        const currStripped = currLine.trim();

        if (!currStripped) {
          // Look ahead: does the list continue across a blank line?
          let peek = i + 1;
          while (peek < n && !lines[peek].trim()) {
            peek++;
          }
          if (peek < n) {
            const nextMatch = lines[peek].match(/^(\s*)([-*]|\d+\.)\s+(.*)$/);
            if (nextMatch) {
              const nextIsOrdered = nextMatch[2].endsWith('.');
              if (nextIsOrdered === isOrdered) {
                i++;
                continue;
              }
            }
          }
          break;
        }

        const currMatch = currLine.match(/^(\s*)([-*]|\d+\.)\s+(.*)$/);
        if (currMatch) {
          const cIndent = currMatch[1];
          const cMarker = currMatch[2];
          const cText = currMatch[3];
          const cOrdered = cMarker.endsWith('.');

          // Sub-item with deeper indentation -> nest under last item
          if (cIndent.length > indent.length && listBlock.items.length > 0) {
            const lastItem = listBlock.items[listBlock.items.length - 1];
            if (!lastItem.children) {
              lastItem.children = [];
            }
            let targetChildList = lastItem.children[lastItem.children.length - 1];
            if (!targetChildList || targetChildList.ordered !== cOrdered) {
              targetChildList = {
                type: 'list',
                ordered: cOrdered,
                items: [],
              };
              lastItem.children.push(targetChildList);
            }
            targetChildList.items.push({ text: cText });
            i++;
            continue;
          } else if (cOrdered === isOrdered) {
            listBlock.items.push({ text: cText });
            i++;
            continue;
          } else {
            // Switched list type at root level
            break;
          }
        } else {
          // Indented continuation line for active list item
          if (listBlock.items.length > 0 && currLine.search(/\S/) > indent.length) {
            const lastItem = listBlock.items[listBlock.items.length - 1];
            if (lastItem.children && lastItem.children.length > 0) {
              const lastChildList = lastItem.children[lastItem.children.length - 1];
              if (lastChildList.items.length > 0) {
                lastChildList.items[lastChildList.items.length - 1].text += ' ' + currStripped;
              } else {
                lastItem.text += ' ' + currStripped;
              }
            } else {
              lastItem.text += ' ' + currStripped;
            }
            i++;
            continue;
          } else {
            break;
          }
        }
      }

      blocks.push(listBlock);
    } else {
      // Paragraph: collect lines until a list marker or blank line
      const pLines: string[] = [stripped];
      i++;
      while (i < n) {
        const nextLine = lines[i];
        const nextStripped = nextLine.trim();
        if (!nextStripped) break;
        if (/^\s*([*+-]|\d+\.)\s+/.test(nextLine)) {
          break;
        }
        pLines.push(nextStripped);
        i++;
      }
      blocks.push({
        type: 'p',
        content: pLines.join(' '),
      });
    }
  }

  return blocks;
}

function renderList(list: BlockList, keyPrefix: string | number, isNested = false): React.ReactNode {
  const ListTag = list.ordered ? 'ol' : 'ul';
  const listClass = list.ordered
    ? isNested
      ? 'list-decimal pl-5 space-y-1 mt-1 text-charcoal-700 dark:text-cream-300'
      : 'list-decimal pl-5 space-y-2 my-2.5'
    : isNested
      ? 'list-disc pl-5 space-y-1 mt-1 text-charcoal-700 dark:text-cream-300'
      : 'list-disc pl-5 space-y-2 my-2.5';

  return (
    <ListTag key={keyPrefix} className={listClass}>
      {list.items.map((it, idx) => (
        <li key={idx} className="leading-relaxed">
          <span>{formatInline(it.text)}</span>
          {it.children && it.children.map((child, cIdx) => renderList(child, `${keyPrefix}-${idx}-${cIdx}`, true))}
        </li>
      ))}
    </ListTag>
  );
}

// Markdown parser for rich text formatting in educational steps
function renderFormattedContent(text: string) {
  const blocks = parseMarkdownBlocks(text);

  return (
    <div className="space-y-3.5 text-[13.5px] sm:text-[14px] leading-[1.68] text-charcoal-600 dark:text-cream-300">
      {blocks.map((block, idx) => {
        if (block.type === 'list') {
          return renderList(block, idx);
        }
        return (
          <p key={idx} className="leading-[1.68]">
            {formatInline(block.content)}
          </p>
        );
      })}
    </div>
  );
}

function formatInline(str: string): React.ReactNode {
  // Bold **text**, inline `code`, and italics *text*
  const regex = /(`[^`]+`|\*\*[^*]+\*\*|\*(?:[^* \n]|(?<=\S)\*)[^*\n]*?(?:[^* \n]|(?<=\S)\*)\*)/g;
  const parts = str.split(regex);

  return parts.map((part, idx) => {
    if (!part) return null;

    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded-md font-mono text-[12px] bg-cream-200 dark:bg-charcoal-800 border border-cream-300/80 dark:border-charcoal-700 text-brand-800 dark:text-brand-300 font-medium"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith('**') && part.endsWith('**')) {
      const inner = part.slice(2, -2);
      return (
        <strong
          key={idx}
          className="font-semibold text-charcoal-900 dark:text-cream-50"
        >
          {formatInline(inner)}
        </strong>
      );
    }

    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      const inner = part.slice(1, -1);
      if (!inner.startsWith(' ') && !inner.endsWith(' ')) {
        return (
          <em
            key={idx}
            className="italic text-charcoal-800 dark:text-cream-100"
          >
            {formatInline(inner)}
          </em>
        );
      }
    }

    return part;
  });
}

export function StepContent({
  step,
  stepIndex,
  totalSteps,
  onNext,
  onPrev,
  hasNext,
  hasPrev,
  nextStepTitle,
  youllLearn,
  isCourseComplete,
  onCompleteCourse,
}: StepContentProps) {
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);
  const [copiedCli, setCopiedCli] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const totalLessonsCount = allLessons.length;
  const totalCourseSteps = allLessons.reduce((acc, l) => acc + (l.steps?.length || 0), 0);

  // Reset quiz selection & scroll reading pane to top on step change
  useEffect(() => {
    setSelectedQuizOption(null);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [stepIndex, step.id]);

  const handleCopyCli = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCli(true);
    setTimeout(() => setCopiedCli(false), 2000);
  };

  return (
    <div className="h-full flex flex-col overflow-hidden bg-cream-50 dark:bg-charcoal-900">
      {/* Scrollable Reading Content Body */}
      <div
        ref={scrollContainerRef}
        className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6"
      >
        <motion.div
          key={`${step.id || stepIndex}-${stepIndex}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-4"
        >
        {/* Step indicator header */}
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-charcoal-400 dark:text-cream-500">
            Step {stepIndex + 1} / {totalSteps}
          </span>
          <Badge variant={typeBadgeVariants[step.type] || 'default'}>
            {step.type}
          </Badge>
        </div>

        {/* Step Title & Subtitle */}
        <div className="pb-1">
          <h2 className="text-xl sm:text-[22px] font-bold font-sans tracking-tight text-charcoal-900 dark:text-cream-50 leading-snug">
            {step.title}
          </h2>
          {step.subtitle && (
            <p className="text-[13px] text-charcoal-500 dark:text-cream-500 mt-1 leading-relaxed">
              {step.subtitle}
            </p>
          )}
        </div>

        {/* 1. Production Symptom Box (The 5-Part Arc Opening) */}
        {step.productionSymptom && (
          <div className="p-4 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/75 dark:bg-rose-950/30 text-rose-950 dark:text-rose-100 shadow-xs">
            <div className="flex items-center gap-2 text-[11px] font-sans font-bold uppercase tracking-wider mb-1.5 text-rose-700 dark:text-rose-400">
              <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 flex-shrink-0" />
              <span>Production Mystery</span>
            </div>
            <p className="text-[13px] leading-relaxed font-sans">{step.productionSymptom}</p>
          </div>
        )}

        {/* 2. Main Educational Text */}
        <div className="py-1">{renderFormattedContent(step.content)}</div>

        {/* 3. Key Idea Callout */}
        {step.keyIdea && <KeyIdea>{step.keyIdea}</KeyIdea>}

        {/* 4. Real Java Code Example */}
        {step.codeExample && (
          <CodeBlock
            code={step.codeExample.code}
            language={step.codeExample.language || 'java'}
            title={step.codeExample.title}
            beforeCode={step.codeExample.beforeCode}
          />
        )}

        {/* 5. Production CLI Inspection Box */}
        {step.cliInspection && (
          <div className="rounded-xl border border-stage-border bg-stage-bg text-slate-100 overflow-hidden shadow-xs">
            <div className="px-3.5 py-2 bg-stage-card border-b border-stage-border flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-slate-300 font-sans font-semibold uppercase tracking-wider text-[10.5px]">
                <Terminal className="w-3.5 h-3.5 text-brand-400" />
                Live Production CLI Inspection
              </span>
              <button
                onClick={() => handleCopyCli(step.cliInspection!.command)}
                className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-mono text-slate-300 hover:text-white hover:bg-white/10 active:scale-95 transition-all"
                title="Copy command"
              >
                {copiedCli ? (
                  <>
                    <Check className="w-3 h-3 text-brand-400" />
                    <span className="text-brand-400 font-semibold">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <div className="p-3.5 text-xs font-mono">
              <div className="text-brand-400 font-semibold break-all">$ {step.cliInspection.command}</div>
              {step.cliInspection.output && (
                <div className="mt-2.5 text-slate-300 text-[11px] font-mono leading-relaxed bg-stage-card/70 p-3 rounded-lg border border-stage-border whitespace-pre-wrap overflow-x-auto">
                  {step.cliInspection.output}
                </div>
              )}
              <div className="mt-2.5 text-[12px] text-slate-400 font-sans leading-relaxed">
                {step.cliInspection.explanation}
              </div>
            </div>
          </div>
        )}

        {/* 6. Interview Tip / Question Callout */}
        {step.interviewTip && (
          <InterviewTip>{step.interviewTip}</InterviewTip>
        )}

        {/* 7. Interactive Micro-Check (Predict the Outcome) */}
        {step.microCheck && (
          <div className="p-4 rounded-xl border border-sky-200 dark:border-sky-800/60 bg-sky-50/75 dark:bg-sky-950/30 text-sky-950 dark:text-sky-100 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-[11px] font-sans font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
              <HelpCircle className="w-4 h-4 text-sky-600 dark:text-sky-400 flex-shrink-0" />
              <span>Micro-Check · Predict the Outcome</span>
            </div>
            <p className="text-[13px] font-semibold font-sans leading-snug text-charcoal-900 dark:text-cream-50">
              {step.microCheck.question}
            </p>
            <div className="space-y-1.5">
              {step.microCheck.options.map((opt, optIdx) => {
                const isSelected = selectedQuizOption === optIdx;
                const isCorrect = optIdx === step.microCheck!.answerIndex;
                return (
                  <button
                    key={optIdx}
                    onClick={() => setSelectedQuizOption(optIdx)}
                    className={`w-full flex items-center justify-between gap-2 text-left px-3 py-2.5 rounded-xl text-[12.5px] font-mono transition-all border active:scale-[0.99] ${
                      isSelected
                        ? isCorrect
                          ? 'bg-emerald-600 text-white border-emerald-600 font-semibold shadow-xs'
                          : 'bg-rose-600 text-white border-rose-600 font-semibold shadow-xs'
                        : 'bg-white dark:bg-charcoal-800 hover:bg-sky-100/50 dark:hover:bg-charcoal-700/80 border-cream-300 dark:border-charcoal-700 hover:border-sky-300 dark:hover:border-sky-700 text-charcoal-800 dark:text-cream-200'
                    }`}
                  >
                    <span>{opt}</span>
                    {isSelected && (
                      isCorrect
                        ? <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-white" />
                        : <XCircle className="w-4 h-4 flex-shrink-0 text-white" />
                    )}
                  </button>
                );
              })}
            </div>
            {selectedQuizOption !== null && (
              <div className="pt-2.5 border-t border-sky-200/80 dark:border-sky-800/60 text-[12.5px] font-sans leading-relaxed text-charcoal-700 dark:text-cream-200 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2.5 animate-fade-in">
                <div>
                  <strong
                    className={
                      selectedQuizOption === step.microCheck.answerIndex
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }
                  >
                    {selectedQuizOption === step.microCheck.answerIndex ? '✓ Correct! ' : '✗ Not quite. '}
                  </strong>
                  {step.microCheck.explanation}
                </div>
                <button
                  onClick={() => setSelectedQuizOption(null)}
                  className="self-start sm:self-auto flex-shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-sky-300 dark:border-sky-700 bg-white dark:bg-charcoal-800 text-sky-900 dark:text-sky-200 hover:bg-sky-100 dark:hover:bg-charcoal-700 active:scale-95 text-xs font-sans font-semibold transition-all cursor-pointer"
                  data-testid="microcheck-retry-button"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Retry</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* "You'll Learn" checklist (shown on step 1) */}
        {stepIndex === 0 && youllLearn && youllLearn.length > 0 && (
          <div className="mt-5 pt-4 border-t border-cream-300/90 dark:border-charcoal-700/90">
            <h3 className="font-sans text-[11px] font-bold uppercase tracking-wider text-charcoal-500 dark:text-cream-400 mb-3">
              You&apos;ll Learn
            </h3>
            <div className="space-y-2">
              {youllLearn.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 text-[13px] leading-relaxed text-charcoal-600 dark:text-cream-300"
                >
                  <CheckCircle2 className="w-4 h-4 text-brand-600 dark:text-brand-400 flex-shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Next Up Lesson Footer Callout (shown on final step of lesson) */}
        {isCourseComplete ? (
          <div className="mt-5 p-4 rounded-xl border border-brand-300 dark:border-brand-700 bg-brand-50/85 dark:bg-brand-950/40 text-brand-950 dark:text-brand-100 space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-sans font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400 flex items-center gap-1.5">
                <span>🏆</span> Course Completed
              </span>
              <span className="text-[11px] font-mono font-bold text-brand-700 dark:text-brand-300">
                {totalLessonsCount} / {totalLessonsCount} Lessons Done
              </span>
            </div>
            <p className="text-[15px] font-bold font-sans text-charcoal-900 dark:text-cream-50">
              You Have Mastered the Java Handbook!
            </p>
            <p className="text-[13px] font-sans text-charcoal-600 dark:text-cream-300 leading-relaxed">
              You have completed all {totalLessonsCount} lessons and {totalCourseSteps} interactive steps covering JVM internals, modern concurrency, Spring Boot architecture, and cloud operations.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <a
                href="/"
                className="px-3.5 py-2 rounded-lg text-xs font-sans font-semibold bg-brand-700 hover:bg-brand-800 text-white active:scale-95 transition-all"
              >
                Course Overview
              </a>
              <button
                onClick={onCompleteCourse}
                className="px-3.5 py-2 rounded-lg text-xs font-sans font-semibold border border-brand-600/35 dark:border-brand-400/35 text-brand-800 dark:text-brand-300 hover:bg-brand-500/10 active:scale-95 transition-all"
              >
                Review from Beginning
              </button>
            </div>
          </div>
        ) : stepIndex === totalSteps - 1 && nextStepTitle ? (
          <div className="mt-5 p-4 rounded-xl border border-brand-200 dark:border-brand-800/70 bg-brand-50/75 dark:bg-brand-950/30 text-brand-950 dark:text-brand-100 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-sans font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
                Lesson Complete · Next Up
              </span>
              <span className="text-[11px] font-mono font-semibold text-brand-700 dark:text-brand-400">
                {stepIndex + 1}/{totalSteps} Done
              </span>
            </div>
            <p className="text-sm font-bold font-sans text-charcoal-900 dark:text-cream-50">
              {nextStepTitle}
            </p>
            <p className="text-xs font-sans text-charcoal-500 dark:text-cream-400">
              Continue your journey through internal JVM architecture and distributed systems.
            </p>
          </div>
        ) : null}
        </motion.div>
      </div>

      {/* Pinned Bottom Navigation Action Bar */}
      <div className="flex-shrink-0 p-3.5 sm:p-4 border-t border-cream-300 dark:border-charcoal-700 bg-cream-50/95 dark:bg-charcoal-900/95 backdrop-blur-md space-y-2.5">
        <div className="flex items-center gap-2.5">
          <button
            onClick={onPrev}
            disabled={!hasPrev}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-[13px] font-sans font-semibold border flex items-center gap-1.5 transition-all ${
              hasPrev
                ? 'bg-cream-50 dark:bg-charcoal-800 text-charcoal-700 dark:text-cream-100 border-cream-300 dark:border-charcoal-600 hover:bg-cream-200 dark:hover:bg-charcoal-700 hover:border-cream-400 dark:hover:border-charcoal-500 active:scale-[0.97] shadow-xs'
                : 'opacity-40 cursor-not-allowed bg-transparent text-charcoal-400 dark:text-cream-500 border-cream-200 dark:border-charcoal-800'
            }`}
            data-testid="prev-step-button"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          {isCourseComplete ? (
            <button
              onClick={onCompleteCourse || onNext}
              className="min-h-[44px] flex-1 px-4 py-2 rounded-xl text-[13px] font-sans font-semibold flex items-center justify-between transition-all bg-brand-700 hover:bg-brand-800 dark:bg-brand-600 dark:hover:bg-brand-500 text-white shadow-sm hover:shadow-md active:scale-[0.98]"
              data-testid="next-step-button"
            >
              <span className="truncate">Finish Course (Overview)</span>
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 ml-2" />
            </button>
          ) : (
            <button
              onClick={onNext}
              disabled={!hasNext}
              className={`min-h-[44px] flex-1 px-4 py-2 rounded-xl text-[13px] font-sans font-semibold flex items-center justify-between transition-all ${
                hasNext
                  ? 'bg-brand-700 hover:bg-brand-800 dark:bg-brand-600 dark:hover:bg-brand-500 text-white shadow-sm hover:shadow-md active:scale-[0.98]'
                  : 'opacity-50 cursor-not-allowed bg-brand-700/50 text-white'
              }`}
              data-testid="next-step-button"
            >
              <span className="truncate">
                Next: {nextStepTitle || 'Next Step'}
              </span>
              <ArrowRight className="w-4 h-4 flex-shrink-0 ml-2" />
            </button>
          )}
        </div>

        {/* Keyboard shortcut hints: visible only on desktop */}
        <div className="hidden md:flex items-center justify-center gap-1.5 text-[10.5px] font-sans text-charcoal-400 dark:text-cream-500">
          <kbd className="px-1.5 py-0.5 rounded font-mono text-[10px] bg-cream-200 dark:bg-charcoal-800 border border-cream-300/80 dark:border-charcoal-700 text-charcoal-600 dark:text-cream-400">
            ←
          </kbd>
          <kbd className="px-1.5 py-0.5 rounded font-mono text-[10px] bg-cream-200 dark:bg-charcoal-800 border border-cream-300/80 dark:border-charcoal-700 text-charcoal-600 dark:text-cream-400">
            →
          </kbd>
          <span>step</span>
          <span className="opacity-40">·</span>
          <kbd className="px-1.5 py-0.5 rounded font-mono text-[10px] bg-cream-200 dark:bg-charcoal-800 border border-cream-300/80 dark:border-charcoal-700 text-charcoal-600 dark:text-cream-400">
            R
          </kbd>
          <span>replay</span>
          <span className="opacity-40">·</span>
          <kbd className="px-1.5 py-0.5 rounded font-mono text-[10px] bg-cream-200 dark:bg-charcoal-800 border border-cream-300/80 dark:border-charcoal-700 text-charcoal-600 dark:text-cream-400">
            Space
          </kbd>
          <span>pause</span>
        </div>
      </div>
    </div>
  );
}
