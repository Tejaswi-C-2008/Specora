import React, { useState } from 'react';
import { ArrowRight, Edit3, Eye, Loader2, Plus, X, MessageSquareQuote } from 'lucide-react';
import { PROJECT_TYPES, SAMPLE_REQUESTS } from '../data/samples.js';

function renderHighlightedMessage(message, highlightQuote) {
  if (!highlightQuote || !message) return message;
  const lowerMsg = message.toLowerCase();
  const lowerQuote = highlightQuote.toLowerCase().trim();
  if (!lowerQuote) return message;

  const idx = lowerMsg.indexOf(lowerQuote);
  if (idx === -1) return message;

  const before = message.slice(0, idx);
  const match = message.slice(idx, idx + lowerQuote.length);
  const after = message.slice(idx + lowerQuote.length);

  return (
    <>
      {before}
      <mark className="quote-highlight">{match}</mark>
      {after}
    </>
  );
}

export default function InputPanel({
  message,
  setMessage,
  projectType,
  setProjectType,
  exclusions,
  onAddExclusion,
  onRemoveExclusion,
  onAnalyze,
  isAnalyzing,
  analyzeStepText,
  hasBrief,
  highlightQuote,
  onClearHighlight,
  onLoadSample,
  error
}) {
  const [isEditingSource, setIsEditingSource] = useState(true);
  const [newExclusion, setNewExclusion] = useState('');

  // Auto-switch to source reference viewer once a brief is generated
  React.useEffect(() => {
    if (hasBrief) setIsEditingSource(false);
    else setIsEditingSource(true);
  }, [hasBrief]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onAnalyze();
  };

  const handleAddExcl = (e) => {
    if (e.key === 'Enter' || e.type === 'click') {
      e.preventDefault();
      const val = newExclusion.trim();
      if (!val) return;
      onAddExclusion(val);
      setNewExclusion('');
    }
  };

  return (
    <aside className="no-print flex flex-col gap-4 lg:sticky lg:top-[116px]">
      <form onSubmit={handleSubmit} className="bb-card p-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-sm font-semibold text-ink">
              {hasBrief && !isEditingSource ? 'Original Client Message' : 'Client Message'}
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              {hasBrief && !isEditingSource
                ? 'Click any quote badge on the right to highlight it here.'
                : 'Paste a chat, WhatsApp note, or email exactly as sent.'}
            </p>
          </div>
          {hasBrief && (
            <button
              type="button"
              onClick={() => {
                onClearHighlight();
                setIsEditingSource((v) => !v);
              }}
              className="inline-flex items-center gap-1 rounded-md border border-line px-2 py-1 text-xs font-medium text-ink-secondary hover:bg-[#FAF9F6] hover:text-ink transition-colors"
            >
              {isEditingSource ? (
                <>
                  <Eye className="h-3.5 w-3.5" /> View
                </>
              ) : (
                <>
                  <Edit3 className="h-3.5 w-3.5" /> Edit
                </>
              )}
            </button>
          )}
        </div>

        {/* One-click Sample Client Requests */}
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
              Try a sample request
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_REQUESTS.map((sample) => (
              <button
                key={sample.id}
                id={`btn-sample-${sample.id}`}
                type="button"
                onClick={() => {
                  onLoadSample(sample);
                  setIsEditingSource(true);
                }}
                className="rounded-md border border-line bg-[#FAF9F6] px-2.5 py-1 text-xs font-medium text-ink-secondary transition-colors hover:border-tealbrand-border hover:bg-tealbrand-soft hover:text-tealbrand"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>

        {/* Editable textarea OR Highlightable Source Reference Box */}
        {isEditingSource || !hasBrief ? (
          <textarea
            id="input-client-message"
            rows={7}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder='Example: "I need an online shopping website where customers can browse products, add them to a cart, and track orders. Make it look modern and launch it quickly."'
            className="bb-input font-serif text-[15px] leading-relaxed resize-y min-h-[160px]"
          />
        ) : (
          <div
            id="source-reference-viewer"
            className="rounded-lg border border-line bg-[#FCFBF9] p-4 font-serif text-[15px] leading-relaxed text-ink whitespace-pre-wrap min-h-[140px] max-h-[300px] overflow-y-auto"
          >
            {renderHighlightedMessage(message, highlightQuote)}
          </div>
        )}

        {highlightQuote && !isEditingSource && (
          <div className="mt-2 flex items-center justify-between rounded-md bg-yellow-50 border border-yellow-200 px-2.5 py-1.5 text-xs text-yellow-900">
            <span className="inline-flex items-center gap-1.5 truncate">
              <MessageSquareQuote className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Highlighting verbatim source line</span>
            </span>
            <button
              type="button"
              onClick={onClearHighlight}
              className="ml-2 font-medium underline hover:no-underline shrink-0"
            >
              Clear
            </button>
          </div>
        )}

        {/* Metadata row: Project Type & Character count */}
        <div className="mt-4 grid grid-cols-1 gap-3">
          <div>
            <label htmlFor="select-project-type" className="block text-xs font-medium text-ink-secondary mb-1">
              Project type hint <span className="text-ink-muted font-normal">(for overlooked checks)</span>
            </label>
            <select
              id="select-project-type"
              value={projectType}
              onChange={(e) => setProjectType(e.target.value)}
              className="bb-input !py-2 text-xs font-medium"
            >
              {PROJECT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* Pre-agreed Exclusions (Section 3.3) */}
          <div>
            <label htmlFor="input-exclusion" className="block text-xs font-medium text-ink-secondary mb-1">
              Agreed exclusions <span className="text-ink-muted font-normal">(optional, out of scope)</span>
            </label>
            <div className="flex gap-1.5">
              <input
                id="input-exclusion"
                type="text"
                value={newExclusion}
                onChange={(e) => setNewExclusion(e.target.value)}
                onKeyDown={handleAddExcl}
                placeholder="e.g., No mobile app in v1"
                className="bb-input !py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={handleAddExcl}
                className="bb-btn-secondary !px-2.5 !py-1.5"
                aria-label="Add exclusion"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
            {exclusions.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {exclusions.map((ex, i) => (
                  <span
                    key={`${ex}-${i}`}
                    className="inline-flex items-center gap-1 rounded-md border border-line bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-medium text-ink-secondary"
                  >
                    {ex}
                    <button
                      type="button"
                      onClick={() => onRemoveExclusion(i)}
                      className="text-ink-muted hover:text-ink"
                      aria-label={`Remove ${ex}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
          >
            {error}
          </div>
        )}

        <button
          id="btn-analyze"
          type="submit"
          disabled={isAnalyzing || !message.trim()}
          className="bb-btn-primary mt-4 w-full"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{analyzeStepText || 'Analyzing request...'}</span>
            </>
          ) : (
            <>
              <span>{hasBrief ? 'Re-analyze Message' : 'Analyze Client Message'}</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>

        <div className="mt-3 flex items-center justify-between text-[11px] text-ink-muted">
          <span>Never invents missing answers</span>
          <span className="font-mono">{message.length} / 10,000</span>
        </div>
      </form>
    </aside>
  );
}