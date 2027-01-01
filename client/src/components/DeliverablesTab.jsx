import React, { useState } from 'react';
import { Ban, CheckSquare, Plus, Trash2 } from 'lucide-react';

export default function DeliverablesTab({
  brief,
  onToggleDeliverable,
  onUpdateDeliverable,
  onAddDeliverable,
  onDeleteDeliverable,
  onAddExclusion,
  onDeleteExclusion
}) {
  const [newTask, setNewTask] = useState('');
  const [newDoneWhen, setNewDoneWhen] = useState('');
  const [newExclusion, setNewExclusion] = useState('');

  const completedCount = brief.deliverablesChecklist.filter((d) => d.checked).length;
  const totalCount = brief.deliverablesChecklist.length;

  const handleAddDeliverable = (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    onAddDeliverable(
      newTask.trim(),
      newDoneWhen.trim() || 'Reviewed and accepted by the client on target devices.'
    );
    setNewTask('');
    setNewDoneWhen('');
  };

  const handleAddExcl = (e) => {
    e.preventDefault();
    if (!newExclusion.trim()) return;
    onAddExclusion(newExclusion.trim());
    setNewExclusion('');
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Deliverables Checklist with Completion Understanding */}
      <section className="bb-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
          <div>
            <div className="flex items-center gap-2">
              <CheckSquare className="h-4 w-4 text-tealbrand" />
              <h3 className="text-sm font-semibold text-ink">Expected Deliverables Checklist</h3>
            </div>
            <p className="text-xs text-ink-muted mt-0.5">
              Each deliverable includes plain-language completion criteria so both sides agree on what “finished” means.
            </p>
          </div>
          <span className="rounded-full bg-[#F3F1EC] px-2.5 py-1 text-xs font-semibold text-ink-secondary">
            {completedCount} / {totalCount} ready
          </span>
        </div>

        {/* Simple progress bar */}
        {totalCount > 0 && (
          <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-[#EAE7DF]">
            <div
              className="h-full rounded-full bg-tealbrand transition-all duration-300"
              style={{ width: `${Math.round((completedCount / totalCount) * 100)}%` }}
            />
          </div>
        )}

        <ul className="space-y-2.5">
          {brief.deliverablesChecklist.map((d) => (
            <li
              key={d.id}
              className={`rounded-lg border p-3 transition-colors ${
                d.checked
                  ? 'border-emerald-200 bg-emerald-50/40'
                  : 'border-line bg-[#FCFBF9]'
              }`}
            >
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={!!d.checked}
                  onChange={() => onToggleDeliverable(d.id)}
                  className="mt-1 h-4 w-4 rounded border-line text-tealbrand focus:ring-tealbrand"
                  aria-label={`Mark ${d.task} complete`}
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <input
                    type="text"
                    value={d.task}
                    onChange={(e) => onUpdateDeliverable(d.id, { task: e.target.value })}
                    className={`w-full bg-transparent text-sm font-medium focus:bg-white focus:px-2 focus:py-0.5 focus:rounded focus:outline-none focus:ring-1 focus:ring-tealbrand/30 ${
                      d.checked ? 'text-ink-muted line-through' : 'text-ink'
                    }`}
                    aria-label="Edit deliverable task"
                  />
                  <div className="flex items-start gap-1.5 text-xs text-ink-secondary">
                    <span className="shrink-0 pt-0.5 font-semibold text-tealbrand">Done when:</span>
                    <textarea
                      rows={2}
                      value={d.doneWhen}
                      onChange={(e) => onUpdateDeliverable(d.id, { doneWhen: e.target.value })}
                      className="flex-1 resize-none bg-transparent text-xs leading-relaxed text-ink-secondary focus:bg-white focus:px-1.5 focus:py-0.5 focus:rounded focus:outline-none focus:ring-1 focus:ring-tealbrand/30"
                      aria-label="Edit completion criteria"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteDeliverable(d.id)}
                  className="text-ink-muted hover:text-red-700 p-1 shrink-0"
                  title="Remove deliverable"
                  aria-label="Remove deliverable"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>

        <form onSubmit={handleAddDeliverable} className="mt-4 rounded-lg border border-dashed border-[#D4D0C7] bg-[#FAF9F6] p-3 space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Add Deliverable
          </p>
          <input
            type="text"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="Deliverable name (e.g., Order confirmation email)"
            className="bb-input !py-1.5 text-xs"
          />
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={newDoneWhen}
              onChange={(e) => setNewDoneWhen(e.target.value)}
              placeholder="Done when... (what proves this deliverable is finished?)"
              className="bb-input !py-1.5 text-xs flex-1"
            />
            <button type="submit" className="bb-btn-secondary !py-1.5 !px-3 text-xs shrink-0">
              <Plus className="h-3.5 w-3.5" /> Add Item
            </button>
          </div>
        </form>
      </section>

      {/* Agreed Exclusions (Section 3.3) */}
      <section className="bb-card p-5">
        <div className="flex items-center gap-2 mb-1">
          <Ban className="h-4 w-4 text-ink-secondary" />
          <h3 className="text-sm font-semibold text-ink">Agreed Exclusions (Out of Scope)</h3>
        </div>
        <p className="text-xs text-ink-muted mb-3">
          Record features both sides explicitly agreed <strong>not</strong> to include in version 1 to keep boundaries clear.
        </p>

        {(brief.agreedExclusions || []).length === 0 ? (
          <p className="text-xs text-ink-muted italic mb-3">
            No exclusions recorded yet (e.g., “Native mobile app”, “Multi-language support”).
          </p>
        ) : (
          <ul className="space-y-1.5 mb-3">
            {brief.agreedExclusions.map((ex, i) => (
              <li
                key={`${ex}-${i}`}
                className="flex items-center justify-between rounded-lg border border-line bg-[#FCFBF9] px-3 py-2 text-xs font-medium text-ink-secondary"
              >
                <span>{ex}</span>
                <button
                  type="button"
                  onClick={() => onDeleteExclusion(i)}
                  className="text-ink-muted hover:text-red-700"
                  aria-label={`Remove ${ex}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={handleAddExcl} className="flex gap-2">
          <input
            type="text"
            value={newExclusion}
            onChange={(e) => setNewExclusion(e.target.value)}
            placeholder="Add an agreed exclusion (e.g., No live courier API in v1)"
            className="bb-input !py-1.5 text-xs"
          />
          <button type="submit" className="bb-btn-secondary !py-1.5 !px-3 text-xs shrink-0">
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </form>
      </section>
    </div>
  );
}