'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { DiagramRenderer } from '@/components/diagrams/DiagramRenderer';
import { RotateCcw, Pause, Play, Box, Square, Zap, ChevronDown } from 'lucide-react';
import { DiagramState } from '@/lib/types';

interface DiagramCanvasProps {
  lessonSlug: string;
  diagramState: DiagramState;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onReplay: () => void;
  diagramAlt?: string;
}

export type SimulationScenario = 'normal' | 'hot-calls' | 'recursion' | 'thread-pin';

const SCENARIO_META: Record<
  SimulationScenario,
  { label: string; desc: string; dot: string; activeBg: string; testId: string }
> = {
  normal: {
    label: 'Normal Execution',
    desc: 'Standard JVM lifecycle flow',
    dot: 'bg-brand-400',
    activeBg: 'bg-brand-600 text-white',
    testId: 'sim-scenario-normal',
  },
  'hot-calls': {
    label: 'Simulate 10,000 Calls (JIT C2)',
    desc: 'Trigger tiered OSR compilation',
    dot: 'bg-amber-400',
    activeBg: 'bg-amber-600 text-white',
    testId: 'sim-scenario-hot-calls',
  },
  recursion: {
    label: 'Trigger Recursion (StackOverflow)',
    desc: 'Exhaust -Xss1m thread stack',
    dot: 'bg-rose-400',
    activeBg: 'bg-rose-600 text-white',
    testId: 'sim-scenario-recursion',
  },
  'thread-pin': {
    label: 'Pin Virtual Thread (synchronized)',
    desc: 'Block carrier thread in monitor',
    dot: 'bg-purple-400',
    activeBg: 'bg-purple-600 text-white',
    testId: 'sim-scenario-thread-pin',
  },
};

export function DiagramCanvas({
  lessonSlug,
  diagramState,
  isPlaying,
  onTogglePlay,
  onReplay,
  diagramAlt,
}: DiagramCanvasProps) {
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [simulationScenario, setSimulationScenario] = useState<SimulationScenario>('normal');
  const [simulatorOpen, setSimulatorOpen] = useState(false);
  const simulatorRef = useRef<HTMLDivElement>(null);

  const handleCloseSimulator = useCallback(() => setSimulatorOpen(false), []);

  useEffect(() => {
    if (!simulatorOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleCloseSimulator();
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (simulatorRef.current && !simulatorRef.current.contains(e.target as Node)) {
        handleCloseSimulator();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [simulatorOpen, handleCloseSimulator]);

  const activeScenario = SCENARIO_META[simulationScenario];

  return (
    <div className="relative w-full h-full flex-1 min-h-0 flex flex-col overflow-hidden rounded-2xl border border-cream-300 dark:border-stage-border shadow-soft bg-stage-bg">
      {/* Docked Controls Header Bar — relative z-30 ensures dropdown paints above StageContainer */}
      <div className="relative z-30 flex-shrink-0 flex items-center justify-between gap-2 px-3 py-2 bg-stage-card/95 backdrop-blur-md border-b border-stage-border text-xs font-sans">
        {/* Left: Playback status indicator */}
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`w-2 h-2 rounded-full flex-shrink-0 ${
              isPlaying ? 'bg-brand-400 animate-pulse' : 'bg-slate-500'
            }`}
          />
          <span className="text-[11px] font-mono font-medium text-slate-300 truncate">
            {isPlaying ? 'Live' : 'Paused'}
            {simulationScenario !== 'normal' && (
              <span className="hidden sm:inline text-amber-300"> · {activeScenario.label}</span>
            )}
          </span>
        </div>

        {/* Right: Controls */}
        <div className="flex items-center gap-1 flex-shrink-0">
          {/* 2D Flat / 3D Isometric Toggle */}
          <button
            onClick={() => setViewMode((v) => (v === '3d' ? '2d' : '3d'))}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 active:scale-95 transition-all font-medium text-[11px]"
            title="Toggle 2D Flat / 3D Isometric View"
            data-testid="toggle-view-mode"
          >
            {viewMode === '3d' ? (
              <>
                <Box className="w-3.5 h-3.5 text-brand-400" />
                <span className="hidden sm:inline">3D Iso</span>
              </>
            ) : (
              <>
                <Square className="w-3.5 h-3.5 text-sky-400" />
                <span className="hidden sm:inline">2D Flat</span>
              </>
            )}
          </button>

          {/* "Break It" Interactive Simulator Menu */}
          <div className="relative" ref={simulatorRef}>
            <button
              onClick={() => setSimulatorOpen((p) => !p)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium active:scale-95 transition-all border ${
                simulationScenario !== 'normal'
                  ? 'bg-amber-500/15 text-amber-300 border-amber-500/40 hover:bg-amber-500/25'
                  : 'border-transparent text-slate-300 hover:text-white hover:bg-white/10'
              }`}
              title="Break It: Runtime Simulations"
              aria-expanded={simulatorOpen}
              aria-haspopup="true"
              data-testid="break-it-button"
            >
              <Zap
                className={`w-3.5 h-3.5 text-amber-400 ${
                  simulationScenario !== 'normal' ? 'fill-amber-400' : ''
                }`}
              />
              <span className="hidden sm:inline">Break It</span>
              <ChevronDown
                className={`w-3 h-3 text-slate-400 transition-transform duration-150 ${
                  simulatorOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {simulatorOpen && (
              <div className="absolute right-0 top-full mt-2 w-72 rounded-xl bg-stage-card border border-stage-border p-1.5 shadow-elevated z-40 text-xs font-sans space-y-1 animate-slide-down">
                <div className="px-2.5 py-1.5 text-[10px] font-mono uppercase font-bold text-slate-400 tracking-wider border-b border-stage-border">
                  Runtime Simulation
                </div>
                {(Object.keys(SCENARIO_META) as SimulationScenario[]).map((key) => {
                  const meta = SCENARIO_META[key];
                  const isActive = simulationScenario === key;
                  return (
                    <button
                      key={key}
                      onClick={() => {
                        setSimulationScenario(key);
                        setSimulatorOpen(false);
                      }}
                      className={`w-full flex items-start gap-2.5 text-left px-2.5 py-2 rounded-lg transition-all active:scale-[0.99] ${
                        isActive
                          ? `${meta.activeBg} shadow-xs`
                          : 'text-slate-200 hover:bg-stage-elevated'
                      }`}
                      data-testid={meta.testId}
                    >
                      <span
                        className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                          isActive ? 'bg-white' : meta.dot
                        }`}
                      />
                      <span className="flex flex-col min-w-0">
                        <span className="text-[11.5px] font-semibold leading-snug">
                          {meta.label}
                        </span>
                        <span
                          className={`text-[10.5px] leading-snug ${
                            isActive ? 'text-white/85' : 'text-slate-400'
                          }`}
                        >
                          {meta.desc}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="w-px h-4 bg-stage-border mx-1" aria-hidden="true" />

          {/* Replay */}
          <button
            onClick={onReplay}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 active:scale-90 transition-all"
            title="Replay packet animation (R)"
            aria-label="Replay"
            data-testid="replay-button"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {/* Play / Pause */}
          <button
            onClick={onTogglePlay}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 active:scale-90 transition-all"
            title={isPlaying ? 'Pause animation (Space)' : 'Play animation (Space)'}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            data-testid="play-pause-button"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* SVG Animation Stage */}
      <div
        className="flex-1 min-h-0 w-full h-full overflow-hidden touch-pan-y"
        role="region"
        aria-label={diagramAlt || 'Interactive Architecture Diagram'}
      >
        <DiagramRenderer
          lessonSlug={lessonSlug}
          diagramState={diagramState}
          isPlaying={isPlaying}
          viewMode={viewMode}
          simulationScenario={simulationScenario}
          diagramAlt={diagramAlt}
        />
      </div>
    </div>
  );
}
