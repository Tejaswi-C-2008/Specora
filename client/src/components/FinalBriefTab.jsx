import React, { useEffect, useState } from 'react';
import {
  BookmarkCheck,
  Check,
  Copy,
  Download,
  Edit3,
  Eye,
  Printer,
  RotateCcw
} from 'lucide-react';
import { buildMarkdownBrief, downloadTextFile } from '../utils/briefFormatter.js';

export default function FinalBriefTab({
  brief,
  originalMessage,
  customBriefText,
  setCustomBriefText,
  onSaveToHistory,
  savedNotice
}) {
  const [viewMode, setViewMode] = useState('preview');
  const [copied, setCopied] = useState(false);

  const generatedMarkdown = buildMarkdownBrief(brief, originalMessage);
  const currentText = customBriefText !== null ? customBriefText : generatedMarkdown;
  const isCustomized = customBriefText !== null;

  useEffect(() => {
    if (customBriefText === null) return;
  }, [customBriefText]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(currentText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadMd = () => {
    const slug = (brief.projectType || 'project-brief').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    downloadTextFile(`${slug}-brief.md`, currentText, 'text/markdown;charset=utf-8');
  };

  const handleDownloadTxt = () => {
    const slug = (brief.projectType || 'project-brief').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const plain = currentText
      .replace(/^#+\s*/gm, '')
      .replace(/\*\*/g, '')
      .replace(/~~/g, '')
      .replace(/^>\s?/gm, '  ');
    downloadTextFile(`${slug}-brief.txt`, plain, 'text/plain;charset=utf-8');
  };

  const handlePrint = () => {
    window.print();
  };

  const openQuestions = (brief.clientQuestions || []).filter((q) => !q.answered);

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Toolbar */}
      <div className="no-print bb-card p-3.5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="inline-flex rounded-lg border border-line bg-[#F4F2ED] p-0.5">
          <button
            type="button"
            onClick={() => setViewMode('preview')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
              viewMode === 'preview' ? 'bg-white text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Eye className="h-3.5 w-3.5" /> Document View
          </button>
          <button
            type="button"
            onClick={() => setViewMode('edit')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
              viewMode === 'edit' ? 'bg-white text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Edit3 className="h-3.5 w-3.5" /> Edit Raw Text
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {isCustomized && (
            <button
              type="button"
              onClick={() => setCustomBriefText(null)}
              className="bb-btn-secondary !py-1.5 !px-2.5 text-xs"
              title="Re-sync brief from structured tabs"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Sync
            </button>
          )}
          <button
            id="btn-save-brief"
            type="button"
            onClick={onSaveToHistory}
            className="bb-btn-secondary !py-1.5 !px-2.5 text-xs"
          >
            <BookmarkCheck className="h-3.5 w-3.5" />
            <span>{savedNotice ? 'Saved!' : 'Save'}</span>
          </button>
          <button
            id="btn-download-txt"
            type="button"
            onClick={handleDownloadTxt}
            className="bb-btn-secondary !py-1.5 !px-2.5 text-xs"
          >
            <Download className="h-3.5 w-3.5" /> .txt
          </button>
          <button
            id="btn-download-md"
            type="button"
            onClick={handleDownloadMd}
            className="bb-btn-secondary !py-1.5 !px-2.5 text-xs"
          >
            <Download className="h-3.5 w-3.5" /> .md
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="bb-btn-secondary !py-1.5 !px-2.5 text-xs"
            title="Print or save as PDF"
          >
            <Printer className="h-3.5 w-3.5" /> PDF
          </button>
          <button
            id="btn-copy-brief"
            type="button"
            onClick={handleCopy}
            className="bb-btn-primary !py-1.5 !px-3.5 text-xs"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" /> Copied!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" /> Copy Brief
              </>
            )}
          </button>
        </div>
      </div>

      {/* Editable Raw Markdown / Plain Text Editor */}
      {viewMode === 'edit' ? (
        <div className="no-print bb-card p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-ink-muted">
              Directly customize the final brief before copying or downloading.
            </p>
            {isCustomized && (
              <span className="text-[11px] font-medium text-tealbrand">
                Custom edits active
              </span>
            )}
          </div>
          <textarea
            id="textarea-final-brief"
            rows={20}
            value={currentText}
            onChange={(e) => setCustomBriefText(e.target.value)}
            className="bb-input font-mono text-xs leading-relaxed resize-y"
          />
        </div>
      ) : (
        /* Styled Printable Brief Preview */
        <article className="bb-card print-container p-6 sm:p-8 space-y-6">
          <header className="border-b border-line pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-tealbrand font-medium">
                Project Brief Draft
              </span>
              <span className="text-xs text-ink-muted">
                {new Date().toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric'
                })}
              </span>
            </div>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-ink">
              {brief.projectType}
            </h2>
            {brief.projectSummary && (
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                {brief.projectSummary}
              </p>
            )}
            {isCustomized && (
              <p className="no-print mt-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-2.5 py-1 inline-block">
                You have custom edits in Raw Text mode — Copy & Download use your edited version.
              </p>
            )}
          </header>

          {/* Confirmed vs Pending side-by-side summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <section>
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-2">
                Confirmed / Stated Requirements
              </h3>
              {brief.clearRequirements.length === 0 ? (
                <p className="text-xs text-ink-muted italic">None stated yet.</p>
              ) : (
                <ul className="space-y-2">
                  {brief.clearRequirements.map((r) => (
                    <li key={r.id} className="text-xs leading-relaxed text-ink">
                      <span className="font-semibold">• {r.item}</span>
                      {r.sourceQuote && (
                        <span className="block font-serif italic text-ink-muted pl-3 mt-0.5">
                          Source: “{r.sourceQuote}”
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section>
              <h3 className="text-xs font-bold uppercase tracking-wider text-red-800 mb-2">
                Pending Decisions (Not Yet Confirmed)
              </h3>
              {brief.missingDetails.length === 0 ? (
                <p className="text-xs text-emerald-800 italic">No pending items left.</p>
              ) : (
                <ul className="space-y-2">
                  {brief.missingDetails.map((m) => (
                    <li key={m.id} className="text-xs leading-relaxed text-ink">
                      <span className="font-semibold">• {m.topic}</span>{' '}
                      <span className="text-ink-muted">({m.impact} impact)</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* Deliverables */}
          <section className="pt-2 border-t border-line">
            <h3 className="text-xs font-bold uppercase tracking-wider text-ink-secondary mb-2.5">
              Expected Deliverables
            </h3>
            <ul className="space-y-2">
              {brief.deliverablesChecklist.map((d) => (
                <li key={d.id} className="flex items-start gap-2 text-xs text-ink">
                  <span className="font-mono text-tealbrand mt-0.5">
                    {d.checked ? '[x]' : '[ ]'}
                  </span>
                  <div>
                    <span className="font-semibold">{d.task}</span>
                    <span className="block text-ink-muted mt-0.5">Done when: {d.doneWhen}</span>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Open Questions */}
          {openQuestions.length > 0 && (
            <section className="pt-2 border-t border-line">
              <h3 className="text-xs font-bold uppercase tracking-wider text-ink-secondary mb-2">
                Open Questions for Client
              </h3>
              <ol className="list-decimal list-inside space-y-1.5 text-xs text-ink">
                {openQuestions.map((q) => (
                  <li key={q.id}>
                    <span className="font-medium">[{q.importance}]</span> {q.question}
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* Agreed Exclusions */}
          {(brief.agreedExclusions || []).length > 0 && (
            <section className="pt-2 border-t border-line">
              <h3 className="text-xs font-bold uppercase tracking-wider text-ink-secondary mb-2">
                Agreed Exclusions (Out of Scope)
              </h3>
              <ul className="list-disc list-inside space-y-1 text-xs text-ink-secondary">
                {brief.agreedExclusions.map((ex, i) => (
                  <li key={i}>{ex}</li>
                ))}
              </ul>
            </section>
          )}

          {/* Original Client Message */}
          <section className="pt-3 border-t border-line">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-ink-muted mb-1.5">
              Original Client Message (Reference)
            </h3>
            <blockquote className="border-l-2 border-tealbrand pl-3 font-serif italic text-sm text-ink-secondary whitespace-pre-wrap">
              {originalMessage}
            </blockquote>
          </section>
        </article>
      )}
    </div>
  );
}