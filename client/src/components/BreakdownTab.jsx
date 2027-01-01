import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CircleHelp,
  Compass,
  MessageSquareQuote,
  Plus,
  Trash2,
  BellRing
} from 'lucide-react';

const IMPACT_STYLES = {
  High: 'bg-red-50 text-red-800 border-red-200',
  Medium: 'bg-amber-50 text-amber-800 border-amber-200',
  Low: 'bg-tealbrand-soft text-tealbrand border-tealbrand-border'
};

export default function BreakdownTab({
  brief,
  onSelectQuote,
  highlightQuote,
  onAddRequirement,
  onUpdateRequirement,
  onDeleteRequirement,
  onDeleteMissing
}) {
  const [newReq, setNewReq] = useState('');

  const handleAddReq = (e) => {
    e.preventDefault();
    const val = newReq.trim();
    if (!val) return;
    onAddRequirement(val);
    setNewReq('');
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Warning / Fallback notice if Gemini failed temporarily */}
      {brief.warning && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
          {brief.warning}
        </div>
      )}

      {/* Change Awareness Alerts (from Section 3.3) */}
      {(brief.changeAlerts || []).length > 0 && (
        <section className="rounded-xl border border-amber-300 bg-amber-50/70 p-4">
          <div className="flex items-center gap-2 mb-2">
            <BellRing className="h-4 w-4 text-amber-800" />
            <h3 className="text-sm font-semibold text-amber-950">
              Change Awareness — Review Before Proceeding
            </h3>
          </div>
          <ul className="space-y-2">
            {brief.changeAlerts.map((alert, i) => (
              <li key={i} className="text-xs leading-relaxed text-amber-900">
                <span className="font-semibold">{alert.issue}:</span> {alert.detail}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 1. Clearly Stated Requirements */}
      <section className="bb-card p-5">
        <div className="flex items-start justify-between gap-2 mb-3.5">
          <div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-700" />
              <h3 className="text-sm font-semibold text-ink">Clearly Stated Requirements</h3>
              <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                {brief.clearRequirements.length}
              </span>
            </div>
            <p className="text-xs text-ink-muted mt-0.5">
              Extracted strictly from what the client wrote. Edit any line or click a quote to locate it.
            </p>
          </div>
        </div>

        <ul className="space-y-2.5">
          {brief.clearRequirements.map((req) => {
            const isHighlighted =
              highlightQuote &&
              req.sourceQuote &&
              highlightQuote.toLowerCase() === req.sourceQuote.toLowerCase();

            return (
              <li
                key={req.id}
                className="group rounded-lg border border-line bg-[#FCFBF9] p-3 transition-colors hover:border-[#D4D0C7]"
              >
                <div className="flex items-start gap-2.5">
                  <textarea
                    rows={2}
                    value={req.item}
                    onChange={(e) => onUpdateRequirement(req.id, e.target.value)}
                    className="flex-1 resize-none bg-transparent text-sm font-medium leading-snug text-ink focus:bg-white focus:px-2 focus:py-1 focus:rounded focus:outline-none focus:ring-1 focus:ring-tealbrand/30"
                    aria-label="Edit requirement"
                  />
                  <button
                    type="button"
                    onClick={() => onDeleteRequirement(req.id)}
                    className="opacity-60 hover:opacity-100 text-ink-muted hover:text-red-700 p-0.5 transition-opacity"
                    title="Remove requirement"
                    aria-label="Remove requirement"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {req.sourceQuote && (
                    <button
                      type="button"
                      onClick={() => onSelectQuote(req.sourceQuote)}
                      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-left font-serif italic text-xs transition-colors ${
                        isHighlighted
                          ? 'border-yellow-400 bg-yellow-100 text-ink'
                          : 'border-emerald-200 bg-emerald-50/70 text-emerald-900 hover:bg-emerald-100'
                      }`}
                      title="Click to highlight this line in the original message"
                    >
                      <MessageSquareQuote className="h-3 w-3 shrink-0 not-italic" />
                      <span className="line-clamp-1">“{req.sourceQuote}”</span>
                    </button>
                  )}
                  {req.confidence && (
                    <span className="text-[11px] text-ink-muted">{req.confidence}</span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>

        <form onSubmit={handleAddReq} className="mt-3 flex gap-2">
          <input
            type="text"
            value={newReq}
            onChange={(e) => setNewReq(e.target.value)}
            placeholder="Add a confirmed requirement manually..."
            className="bb-input !py-1.5 text-xs"
          />
          <button type="submit" className="bb-btn-secondary !py-1.5 !px-3 text-xs shrink-0">
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </form>
      </section>

      {/* 2. Ambiguous / Confusing Words */}
      <section className="bb-card p-5">
        <div className="flex items-center gap-2 mb-1">
          <AlertTriangle className="h-4 w-4 text-amber-700" />
          <h3 className="text-sm font-semibold text-ink">Ambiguous / Confusing Phrases</h3>
          <span className="rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
            {brief.ambiguousStatements.length}
          </span>
        </div>
        <p className="text-xs text-ink-muted mb-3.5">
          Words that can mean different things to clients and developers — clarify before estimating.
        </p>

        {brief.ambiguousStatements.length === 0 ? (
          <p className="text-xs text-ink-muted italic">
            No vague or subjective phrases were flagged in this message.
          </p>
        ) : (
          <ul className="space-y-2.5">
            {brief.ambiguousStatements.map((amb) => {
              const isHighlighted =
                highlightQuote &&
                amb.sourceQuote &&
                highlightQuote.toLowerCase() === amb.sourceQuote.toLowerCase();

              return (
                <li
                  key={amb.id}
                  className="rounded-lg border border-amber-200/80 bg-amber-50/40 p-3"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-amber-100 px-2 py-0.5 font-mono text-xs font-medium text-amber-950">
                      {amb.phrase}
                    </span>
                    {amb.sourceQuote && (
                      <button
                        type="button"
                        onClick={() => onSelectQuote(amb.sourceQuote)}
                        className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-serif italic text-[11px] transition-colors ${
                          isHighlighted
                            ? 'border-yellow-400 bg-yellow-100 text-ink'
                            : 'border-amber-200 bg-white text-ink-secondary hover:bg-amber-50'
                        }`}
                      >
                        <MessageSquareQuote className="h-3 w-3 shrink-0 not-italic" />
                        <span className="line-clamp-1">“{amb.sourceQuote}”</span>
                      </button>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                    {amb.whyUnclear}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* 3. Missing / Undecided Details */}
      <section className="bb-card p-5">
        <div className="flex items-center gap-2 mb-1">
          <CircleHelp className="h-4 w-4 text-red-700" />
          <h3 className="text-sm font-semibold text-ink">Missing / Pending Decisions</h3>
          <span className="rounded-full bg-red-50 border border-red-200 px-2 py-0.5 text-[11px] font-semibold text-red-800">
            {brief.missingDetails.length}
          </span>
        </div>
        <p className="text-xs text-ink-muted mb-3.5">
          Details the client has not provided yet. Never treat these as confirmed assumptions.
        </p>

        {brief.missingDetails.length === 0 ? (
          <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
            All tracked open decisions have been resolved!
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {brief.missingDetails.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-ink">{item.topic}</span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                        IMPACT_STYLES[item.impact] || IMPACT_STYLES.Medium
                      }`}
                    >
                      {item.impact} impact
                    </span>
                  </div>
                  <p className="text-xs text-ink-muted mt-0.5">{item.note}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteMissing(item.id)}
                  className="text-ink-muted hover:text-red-700 p-1 shrink-0"
                  title="Dismiss item"
                  aria-label={`Dismiss ${item.topic}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 4. Project-Type Guidance (from Section 3.3) */}
      {(brief.projectTypeGuidance || []).length > 0 && (
        <section className="rounded-xl border border-tealbrand-border bg-tealbrand-soft/60 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Compass className="h-4 w-4 text-tealbrand" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-tealbrand">
              Project-Type Guidance · {brief.projectType}
            </h3>
          </div>
          <ul className="space-y-1.5">
            {brief.projectTypeGuidance.map((tip, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-ink-secondary">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-tealbrand" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}