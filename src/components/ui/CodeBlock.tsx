'use client';

import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CodeBlockProps {
  code: string;
  language?: string;
  title?: string;
  beforeCode?: string;
}

// Java syntax highlighter tokenizer emitting semantic code tokens
function highlightJava(code: string): React.ReactNode[] {
  const lines = code.split('\n');

  return lines.map((line, lineIndex) => {
    const tokenRegex =
      /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|@\w+|\b(?:public|private|protected|class|interface|abstract|static|final|void|int|long|double|float|boolean|char|byte|short|String|return|new|if|else|for|while|do|switch|case|break|continue|try|catch|finally|throw|throws|extends|implements|import|package|this|super|null|true|false|var|record|sealed|permits|yield|default|instanceof|synchronized|volatile|transient|native|assert|enum)\b|\b(?:System|Math|Arrays|Collections|List|Set|Map|HashMap|ArrayList|LinkedList|Optional|CompletableFuture|ExecutorService|Executors|Thread|Runnable|Stream|Collectors|Override|Autowired|Service|Repository|Component|RestController|GetMapping|PostMapping|RequestMapping|PathVariable|RequestBody|ResponseEntity|Mono|Flux)\b|\b\d+\b|[{}\[\](),;.:=+\-*/%&|^!<>?])/g;

    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = tokenRegex.exec(line)) !== null) {
      if (match.index > lastIndex) {
        parts.push(line.substring(lastIndex, match.index));
      }

      const token = match[0];
      if (token.startsWith('//') || token.startsWith('/*')) {
        parts.push(
          <span key={match.index} className="text-charcoal-400 dark:text-slate-400 italic">
            {token}
          </span>
        );
      } else if (token.startsWith('"') || token.startsWith("'")) {
        parts.push(
          <span key={match.index} className="text-amber-700 dark:text-amber-300">
            {token}
          </span>
        );
      } else if (token.startsWith('@')) {
        parts.push(
          <span key={match.index} className="text-violet-700 dark:text-violet-300 font-semibold">
            {token}
          </span>
        );
      } else if (
        /^(public|private|protected|class|interface|abstract|static|final|void|int|long|double|float|boolean|char|byte|short|return|new|if|else|for|while|do|switch|case|break|continue|try|catch|finally|throw|throws|extends|implements|import|package|this|super|null|true|false|var|record|sealed|permits|yield|default|instanceof|synchronized|volatile|transient|native|assert|enum)$/.test(
          token
        )
      ) {
        parts.push(
          <span key={match.index} className="text-sky-700 dark:text-sky-300 font-semibold">
            {token}
          </span>
        );
      } else if (
        /^(System|Math|Arrays|Collections|List|Set|Map|HashMap|ArrayList|LinkedList|Optional|CompletableFuture|ExecutorService|Executors|Thread|Runnable|Stream|Collectors|String|Override|Autowired|Service|Repository|Component|RestController|GetMapping|PostMapping|RequestMapping|PathVariable|RequestBody|ResponseEntity|Mono|Flux)$/.test(
          token
        )
      ) {
        parts.push(
          <span key={match.index} className="text-brand-700 dark:text-brand-300 font-semibold">
            {token}
          </span>
        );
      } else if (/^\d+$/.test(token)) {
        parts.push(
          <span key={match.index} className="text-rose-700 dark:text-rose-300">
            {token}
          </span>
        );
      } else if (/^[=+\-*/%&|^!<>?:.]$/.test(token)) {
        parts.push(
          <span key={match.index} className="text-charcoal-500 dark:text-slate-400">
            {token}
          </span>
        );
      } else {
        parts.push(token);
      }

      lastIndex = tokenRegex.lastIndex;
    }

    if (lastIndex < line.length) {
      parts.push(line.substring(lastIndex));
    }

    return (
      <span key={lineIndex} className="table-row">
        <span
          aria-hidden="true"
          className="table-cell pr-4 text-right select-none text-charcoal-400/70 dark:text-slate-600 text-[11px] font-mono pointer-events-none w-8"
        >
          {lineIndex + 1}
        </span>
        <span className="table-cell">{parts}</span>
      </span>
    );
  });
}

export function CodeBlock({
  code,
  language = 'java',
  title,
  beforeCode,
}: CodeBlockProps) {
  const [activeTab, setActiveTab] = useState<'after' | 'before'>('after');
  const [copied, setCopied] = useState(false);

  const displayCode = activeTab === 'before' && beforeCode ? beforeCode : code;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(displayCode.trim());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.warn('Copy failed', e);
    }
  };

  return (
    <div className="my-4 rounded-xl overflow-hidden border border-cream-300 dark:border-charcoal-700 bg-cream-100/90 dark:bg-stage-bg shadow-xs">
      {/* Code Header Bar with Tab Toggle and Copy Button */}
      <div className="flex items-center justify-between px-3.5 py-2 bg-cream-200/75 dark:bg-stage-card border-b border-cream-300 dark:border-charcoal-700 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          {beforeCode ? (
            <div className="flex bg-cream-300/70 dark:bg-charcoal-900 p-0.5 rounded-lg text-[11px] font-sans font-medium border border-cream-300/60 dark:border-charcoal-700">
              <button
                onClick={() => setActiveTab('before')}
                className={`px-2.5 py-1 rounded-md transition-all active:scale-95 ${
                  activeTab === 'before'
                    ? 'bg-white dark:bg-charcoal-700 shadow-xs text-charcoal-900 dark:text-cream-50 font-semibold'
                    : 'text-charcoal-500 dark:text-cream-400 hover:text-charcoal-900 dark:hover:text-cream-100'
                }`}
              >
                Before
              </button>
              <button
                onClick={() => setActiveTab('after')}
                className={`px-2.5 py-1 rounded-md transition-all active:scale-95 ${
                  activeTab === 'after'
                    ? 'bg-white dark:bg-charcoal-700 shadow-xs text-charcoal-900 dark:text-cream-50 font-semibold'
                    : 'text-charcoal-500 dark:text-cream-400 hover:text-charcoal-900 dark:hover:text-cream-100'
                }`}
              >
                After / Modern
              </button>
            </div>
          ) : (
            <span className="font-mono font-semibold text-charcoal-600 dark:text-slate-300 uppercase tracking-wider text-[10.5px] truncate">
              {title || language}
            </span>
          )}
        </div>

        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-sans font-semibold text-charcoal-600 dark:text-slate-300 hover:bg-cream-300/70 dark:hover:bg-charcoal-700 hover:text-charcoal-900 dark:hover:text-white active:scale-95 transition-all"
          title="Copy code to clipboard"
          aria-label="Copy code to clipboard"
          data-testid="copy-code-button"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
              <span className="text-brand-700 dark:text-brand-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Semantic <pre><code> Block */}
      <pre className="p-3.5 overflow-x-auto text-[12px] font-mono leading-[1.65] text-charcoal-900 dark:text-slate-100 scrollbar-none">
        <code className="table w-full font-mono">{highlightJava(displayCode.trim())}</code>
      </pre>
    </div>
  );
}
