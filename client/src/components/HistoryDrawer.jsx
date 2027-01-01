import React from 'react';
import { Clock, Trash2, X, FolderOpen } from 'lucide-react';

export default function HistoryDrawer({ isOpen, items, onClose, onLoad, onDelete }) {
  if (!isOpen) return null;

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-ink/25 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-surface shadow-2xl border-l border-line">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <h2 className="text-sm font-bold text-ink">Saved Briefs</h2>
            <p className="text-xs text-ink-muted">Stored locally in your browser</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-[#F3F1EC] hover:text-ink"
            aria-label="Close saved briefs"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center px-6">
              <FolderOpen className="h-8 w-8 text-ink-muted/60 mb-2" />
              <p className="text-sm font-medium text-ink">No saved briefs yet</p>
              <p className="text-xs text-ink-muted mt-1">
                Analyze a client message and click “Save” in the Final Brief tab to keep a copy here.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((entry) => (
                <li
                  key={entry.id}
                  className="rounded-xl border border-line bg-[#FCFBF9] p-3.5 hover:border-tealbrand-border transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onLoad(entry)}
                      className="text-left flex-1 min-w-0"
                    >
                      <span className="inline-block rounded bg-tealbrand-soft px-1.5 py-0.5 text-[10px] font-semibold text-tealbrand">
                        {entry.brief?.projectType || 'Project Brief'}
                      </span>
                      <p className="mt-1.5 font-serif text-xs text-ink line-clamp-2">
                        “{entry.originalMessage}”
                      </p>
                      <div className="mt-2 flex items-center gap-3 text-[11px] text-ink-muted">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(entry.savedAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short'
                          })}
                        </span>
                        <span>{entry.brief?.clearRequirements?.length || 0} confirmed</span>
                        <span>{entry.brief?.missingDetails?.length || 0} pending</span>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(entry.id)}
                      className="p-1 text-ink-muted hover:text-red-700 shrink-0"
                      title="Delete saved brief"
                      aria-label="Delete saved brief"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}