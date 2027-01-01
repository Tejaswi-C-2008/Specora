import React from 'react';
import { History, Sparkles, ShieldCheck, RotateCcw } from 'lucide-react';
import { WORKFLOW_STAGES } from '../data/samples.js';

export default function Header({
  activeStage,
  engineInfo,
  savedCount,
  hasBrief,
  onOpenHistory,
  onReset,
  onStageClick
}) {
  const isGemini = engineInfo?.mode === 'gemini';

  return (
    <header className="no-print border-b border-line bg-surface/90 backdrop-blur-sm sticky top-0 z-30">
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
        {/* Top Row: Brand & Controls */}
        <div className="flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-tealbrand text-white shadow-soft"
              aria-hidden="true"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 18V8a2 2 0 0 1 2-2h5" />
                <path d="M20 18V8a2 2 0 0 0-2-2h-5" />
                <path d="M4 14h16" />
                <circle cx="12" cy="6" r="1.8" fill="currentColor" stroke="none" />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-ink truncate">
                  Specora
                </h1>
                <span className="hidden sm:inline-block h-1 w-1 rounded-full bg-line" />
                <span className="hidden sm:inline text-xs font-medium text-ink-muted truncate">
                  Client message to verified project brief
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div
              className={`hidden md:inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
                isGemini
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-amber-200 bg-amber-50 text-amber-800'
              }`}
              title={
                isGemini
                  ? `Connected to Google Gemini (${engineInfo.model})`
                  : 'Running with smart offline analyzer. Add GEMINI_API_KEY in server/.env to enable Gemini AI.'
              }
            >
              {isGemini ? <Sparkles className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
              <span>{isGemini ? 'Gemini AI Live' : 'Smart Offline Mode'}</span>
            </div>

            {hasBrief && (
              <button
                id="btn-new-brief"
                type="button"
                onClick={onReset}
                className="bb-btn-secondary !px-3 !py-1.5 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">New Message</span>
              </button>
            )}

            <button
              id="btn-open-history"
              type="button"
              onClick={onOpenHistory}
              className="bb-btn-secondary !px-3 !py-1.5 text-xs"
            >
              <History className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Saved</span>
              {savedCount > 0 && (
                <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-tealbrand-soft px-1 text-[10px] font-semibold text-tealbrand">
                  {savedCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* 6-Stage Product Workflow Bar (from Round 1 Proposal Section 4.1) */}
        <nav
          aria-label="Project brief workflow stages"
          className="flex items-center gap-1 overflow-x-auto pb-2.5 pt-0.5 no-scrollbar"
        >
          {WORKFLOW_STAGES.map((stage, idx) => {
            const isCompleted = hasBrief && stage.id < activeStage;
            const isCurrent = stage.id === activeStage;
            const isClickable = hasBrief || stage.id === 1;

            return (
              <React.Fragment key={stage.id}>
                <button
                  type="button"
                  disabled={!isClickable}
                  onClick={() => onStageClick(stage.id)}
                  className={`group flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-left transition-colors ${
                    isCurrent
                      ? 'bg-tealbrand-soft text-tealbrand'
                      : isCompleted
                      ? 'text-ink-secondary hover:bg-[#F3F1EC]'
                      : isClickable
                      ? 'text-ink-muted hover:bg-[#F3F1EC]'
                      : 'text-ink-muted/60 cursor-default'
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${
                      isCurrent
                        ? 'bg-tealbrand text-white'
                        : isCompleted
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#E8E5DE] text-ink-secondary'
                    }`}
                  >
                    {stage.id}
                  </span>
                  <span className="text-[11px] font-semibold tracking-tight">{stage.title}</span>
                </button>
                {idx < WORKFLOW_STAGES.length - 1 && (
                  <span className="h-px w-3 shrink-0 bg-line" aria-hidden="true" />
                )}
              </React.Fragment>
            );
          })}
        </nav>
      </div>
    </header>
  );
}