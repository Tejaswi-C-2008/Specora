import React, { useState } from 'react';
import {
  Check,
  Copy,
  Loader2,
  MessageCircleReply,
  Plus,
  Trash2,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import { buildClientQuestionsMessage } from '../utils/briefFormatter.js';
import { SAMPLE_REQUESTS } from '../data/samples.js';

const PRIORITY_STYLES = {
  High: 'bg-red-50 text-red-800 border-red-200',
  Medium: 'bg-amber-50 text-amber-800 border-amber-200',
  Low: 'bg-tealbrand-soft text-tealbrand border-tealbrand-border'
};

export default function QuestionsTab({
  brief,
  activeSampleId,
  onToggleQuestionSelect,
  onUpdateQuestion,
  onAddQuestion,
  onDeleteQuestion,
  onUpdateWithReply,
  isUpdatingReply,
  replyFeedback
}) {
  const [copied, setCopied] = useState(false);
  const [newQuestion, setNewQuestion] = useState('');
  const [newImportance, setNewImportance] = useState('High');
  const [replyText, setReplyText] = useState('');

  const openQuestions = brief.clientQuestions.filter((q) => !q.answered);
  const answeredQuestions = brief.clientQuestions.filter((q) => q.answered);
  const selectedOpenCount = openQuestions.filter((q) => q.selected).length;

  const matchingSample = SAMPLE_REQUESTS.find((s) => s.id === activeSampleId);

  const handleCopy = async () => {
    const formatted = buildClientQuestionsMessage(brief.clientQuestions);
    if (!formatted) return;
    await navigator.clipboard.writeText(formatted);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAdd = (e) => {
    e.preventDefault();
    const val = newQuestion.trim();
    if (!val) return;
    onAddQuestion(val, newImportance);
    setNewQuestion('');
  };

  const handleReplySubmit = (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    onUpdateWithReply(replyText);
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Prioritized Client Questions */}
      <section className="bb-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-semibold text-ink">
              Questions to Send to the Client
            </h3>
            <p className="text-xs text-ink-muted mt-0.5">
              Ranked by project impact so the most critical decisions happen first. Select questions to copy directly to WhatsApp or email.
            </p>
          </div>
          <button
            id="btn-copy-questions"
            type="button"
            disabled={selectedOpenCount === 0}
            onClick={handleCopy}
            className="bb-btn-primary !py-2 !px-3.5 text-xs shrink-0"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" /> Copied!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" /> Copy {selectedOpenCount} Question{selectedOpenCount === 1 ? '' : 's'}
              </>
            )}
          </button>
        </div>

        {openQuestions.length === 0 ? (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs text-emerald-900 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>Every listed question has been answered! Review your finalized brief in the Final Brief tab.</span>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {openQuestions.map((q) => (
              <li
                key={q.id}
                className={`rounded-lg border p-3 transition-colors ${
                  q.selected
                    ? 'border-tealbrand-border bg-[#FCFBF9]'
                    : 'border-line bg-surface opacity-75'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={q.selected}
                    onChange={() => onToggleQuestionSelect(q.id)}
                    className="mt-1 h-4 w-4 rounded border-line text-tealbrand focus:ring-tealbrand"
                    aria-label="Include question when copying"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                          PRIORITY_STYLES[q.importance] || PRIORITY_STYLES.Medium
                        }`}
                      >
                        {q.importance} priority
                      </span>
                      {q.relatedTopic && (
                        <span className="text-[11px] font-medium text-ink-muted">
                          {q.relatedTopic}
                        </span>
                      )}
                    </div>
                    <textarea
                      rows={2}
                      value={q.question}
                      onChange={(e) => onUpdateQuestion(q.id, e.target.value)}
                      className="w-full resize-none bg-transparent text-sm font-medium leading-snug text-ink focus:bg-white focus:px-2 focus:py-1 focus:rounded focus:outline-none focus:ring-1 focus:ring-tealbrand/30"
                      aria-label="Edit client question"
                    />
                    {q.reason && (
                      <p className="mt-1 text-xs text-ink-muted">
                        Why this matters: {q.reason}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteQuestion(q.id)}
                    className="text-ink-muted hover:text-red-700 p-1 shrink-0"
                    title="Delete question"
                    aria-label="Delete question"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {/* Add Custom Question */}
        <form onSubmit={handleAdd} className="mt-4 flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
            placeholder="Add your own question for the client..."
            className="bb-input !py-1.5 text-xs flex-1"
          />
          <select
            value={newImportance}
            onChange={(e) => setNewImportance(e.target.value)}
            className="bb-input !py-1.5 text-xs sm:w-32"
            aria-label="Question priority"
          >
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          <button type="submit" className="bb-btn-secondary !py-1.5 !px-3 text-xs shrink-0">
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </form>

        {/* Answered Questions Archive */}
        {answeredQuestions.length > 0 && (
          <div className="mt-5 pt-4 border-t border-line">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-800 mb-2.5">
              Resolved From Client Reply ({answeredQuestions.length})
            </h4>
            <ul className="space-y-2">
              {answeredQuestions.map((q) => (
                <li
                  key={q.id}
                  className="rounded-lg border border-emerald-200 bg-emerald-50/60 px-3 py-2 text-xs"
                >
                  <p className="text-ink-muted line-through">{q.question}</p>
                  <p className="text-emerald-950 font-medium mt-0.5">
                    Client confirmed: “{q.answer}”
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Response Understanding + Change Awareness (from Section 3.3) */}
      <section className="bb-card p-5 border-tealbrand-border/70">
        <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
          <div>
            <div className="flex items-center gap-2">
              <MessageCircleReply className="h-4 w-4 text-tealbrand" />
              <h3 className="text-sm font-semibold text-ink">
                Update Brief With Client’s Reply
              </h3>
            </div>
            <p className="text-xs text-ink-muted mt-0.5">
              When the client responds, paste their message here to mark resolved items and flag any scope changes or contradictions.
            </p>
          </div>
          {matchingSample?.sampleReply && (
            <button
              id="btn-load-sample-reply"
              type="button"
              onClick={() => setReplyText(matchingSample.sampleReply)}
              className="rounded-md border border-tealbrand-border bg-tealbrand-soft px-2.5 py-1 text-xs font-medium text-tealbrand hover:bg-[#dcebe9] transition-colors shrink-0"
            >
              Load Sample Reply
            </button>
          )}
        </div>

        <form onSubmit={handleReplySubmit}>
          <textarea
            id="input-client-reply"
            rows={4}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder='Paste what the client replied, e.g., "We want UPI and Cash on Delivery. Just show order status labels. I will send photos by Friday."'
            className="bb-input font-serif text-sm leading-relaxed"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-ink-muted">
              Only explicitly answered points are moved to Confirmed Requirements.
            </span>
            <button
              id="btn-update-reply"
              type="submit"
              disabled={isUpdatingReply || replyText.trim().length < 3}
              className="bb-btn-primary !py-2 !px-4 text-xs"
            >
              {isUpdatingReply ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Reviewing reply...
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" /> Apply Reply to Brief
                </>
              )}
            </button>
          </div>
        </form>

        {replyFeedback && (
          <div className="mt-3 rounded-lg border border-tealbrand-border bg-tealbrand-soft/60 px-3.5 py-2.5 text-xs text-ink">
            <p className="font-semibold text-tealbrand">{replyFeedback.summary}</p>
            {(replyFeedback.changeAlerts || []).length > 0 && (
              <p className="mt-1 text-amber-900">
                {replyFeedback.changeAlerts.length} change alert(s) added — check the Breakdown tab to review before proceeding.
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}