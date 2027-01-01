import React from 'react';
import { AlertTriangle, CheckCircle2, CircleHelp, FileText, ArrowUpRight } from 'lucide-react';
import { SAMPLE_REQUESTS } from '../data/samples.js';

export default function EmptyState({ onSelectAndAnalyze }) {
  return (
    <div className="bb-card p-6 sm:p-8 flex flex-col justify-between min-h-[460px] animate-fade-up">
      <div>
        <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-tealbrand">
          How Specora Works
        </span>
        <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-ink leading-tight">
          Stop guessing what clients meant before you start coding.
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-ink-secondary max-w-xl">
          Paste a short chat message or email on the left. Specora turns it into a structured first-draft brief while keeping confirmed facts strictly separate from vague words and undecided details — and never invents answers on the client’s behalf.
        </p>

        {/* Three core pillars */}
        <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4">
            <CheckCircle2 className="h-4 w-4 text-emerald-700 mb-2" />
            <h3 className="text-xs font-semibold text-ink">Clear Requirements</h3>
            <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
              Every point links back to the exact line the client wrote so you can verify it.
            </p>
          </div>

          <div className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-4">
            <AlertTriangle className="h-4 w-4 text-amber-700 mb-2" />
            <h3 className="text-xs font-semibold text-ink">Vague Words Flagged</h3>
            <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
              Catches risky phrases like “modern”, “simple”, or “quickly” before scope drifts.
            </p>
          </div>

          <div className="rounded-xl border border-red-200/80 bg-red-50/40 p-4">
            <CircleHelp className="h-4 w-4 text-red-700 mb-2" />
            <h3 className="text-xs font-semibold text-ink">Questions Ranked</h3>
            <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
              Prepares plain-language questions sorted by impact to copy directly to your client.
            </p>
          </div>
        </div>
      </div>

      {/* Quick-launch demo cards */}
      <div className="mt-8 pt-6 border-t border-line">
        <div className="flex items-center gap-2 mb-3">
          <FileText className="h-3.5 w-3.5 text-ink-muted" />
          <span className="text-xs font-semibold text-ink-secondary">
            Jump straight in with a demo scenario:
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {SAMPLE_REQUESTS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelectAndAnalyze(s)}
              className="group rounded-lg border border-line bg-[#FCFBF9] p-3 text-left transition-all hover:border-tealbrand-border hover:bg-tealbrand-soft/40"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-semibold text-ink group-hover:text-tealbrand">
                  {s.label}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-ink-muted group-hover:text-tealbrand transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <p className="mt-1 font-serif italic text-[11px] text-ink-muted line-clamp-2">
                “{s.message}”
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}