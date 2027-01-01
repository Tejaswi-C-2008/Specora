import React, { useEffect, useState } from 'react';
import {
  FileText,
  Layers,
  ListChecks,
  MessageSquareText,
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import Header from './components/Header.jsx';
import InputPanel from './components/InputPanel.jsx';
import EmptyState from './components/EmptyState.jsx';
import BreakdownTab from './components/BreakdownTab.jsx';
import QuestionsTab from './components/QuestionsTab.jsx';
import DeliverablesTab from './components/DeliverablesTab.jsx';
import FinalBriefTab from './components/FinalBriefTab.jsx';
import HistoryDrawer from './components/HistoryDrawer.jsx';

const STORAGE_KEY = 'specora_saved_briefs_v1';
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

const TABS = [
  { id: 'breakdown', label: 'Breakdown', icon: Layers, stage: 2 },
  { id: 'questions', label: 'Client Questions', icon: MessageSquareText, stage: 4 },
  { id: 'deliverables', label: 'Deliverables', icon: ListChecks, stage: 5 },
  { id: 'final', label: 'Final Brief', icon: FileText, stage: 6 }
];

export default function App() {
  const [message, setMessage] = useState('');
  const [projectType, setProjectType] = useState('Auto-detect');
  const [exclusions, setExclusions] = useState([]);
  const [activeSampleId, setActiveSampleId] = useState(null);

  const [brief, setBrief] = useState(null);
  const [originalSnapshot, setOriginalSnapshot] = useState('');
  const [customBriefText, setCustomBriefText] = useState(null);

  const [activeTab, setActiveTab] = useState('breakdown');
  const [activeStage, setActiveStage] = useState(1);
  const [highlightQuote, setHighlightQuote] = useState('');

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeStepText, setAnalyzeStepText] = useState('');
  const [isUpdatingReply, setIsUpdatingReply] = useState(false);
  const [replyFeedback, setReplyFeedback] = useState(null);
  const [error, setError] = useState('');

  const [engineInfo, setEngineInfo] = useState({ mode: 'fallback', model: 'checking' });
  const [historyOpen, setHistoryOpen] = useState(false);
  const [savedBriefs, setSavedBriefs] = useState([]);
  const [savedNotice, setSavedNotice] = useState(false);

  // Load saved briefs from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSavedBriefs(parsed);
      }
    } catch {
      // Ignore corrupt localStorage entries
    }
  }, []);

  // Check backend health / active AI mode
  useEffect(() => {
    fetch(`${API_BASE}/api/health`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setEngineInfo(data);
      })
      .catch(() => {
        // Leave default fallback state
      });
  }, []);

  const persistSavedBriefs = (next) => {
    setSavedBriefs(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage quota full — ignore gracefully
    }
  };

  const runAnalysis = async (overrideMessage, overrideType) => {
    const msgToAnalyze = (overrideMessage !== undefined ? overrideMessage : message).trim();
    const typeToUse = overrideType !== undefined ? overrideType : projectType;

    if (msgToAnalyze.length < 5) {
      setError('Please enter at least a short sentence describing the client request.');
      return;
    }

    setError('');
    setReplyFeedback(null);
    setHighlightQuote('');
    setIsAnalyzing(true);
    setActiveStage(2);
    setAnalyzeStepText('Reading client message...');

    const stageTimer1 = setTimeout(() => {
      setActiveStage(3);
      setAnalyzeStepText('Finding vague words & missing gaps...');
    }, 350);

    try {
      const res = await fetch(`${API_BASE}/api/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: msgToAnalyze,
          projectType: typeToUse,
          exclusions
        })
      });

      const text = await res.text();
      let data = {};
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        throw new Error(res.ok ? 'Received an unexpected response from the server.' : `Server error (${res.status}).`);
      }
      if (!res.ok) {
        throw new Error(data?.error || 'Could not analyze this message.');
      }

      setBrief({
        ...data,
        agreedExclusions:
          exclusions.length > 0
            ? Array.from(new Set([...(data.agreedExclusions || []), ...exclusions]))
            : data.agreedExclusions || []
      });
      setOriginalSnapshot(msgToAnalyze);
      setCustomBriefText(null);
      setActiveTab('breakdown');
      setActiveStage(3);
    } catch (err) {
      setError(err.message || 'Something went wrong while contacting the server.');
      setActiveStage(1);
    } finally {
      clearTimeout(stageTimer1);
      setIsAnalyzing(false);
      setAnalyzeStepText('');
    }
  };

  const handleLoadSample = (sample) => {
    setMessage(sample.message);
    setProjectType(sample.projectType);
    setActiveSampleId(sample.id);
    setError('');
  };

  const handleSelectAndAnalyze = (sample) => {
    handleLoadSample(sample);
    runAnalysis(sample.message, sample.projectType);
  };

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    const match = TABS.find((t) => t.id === tabId);
    if (match) setActiveStage(match.stage);
  };

  const handleStageClick = (stageId) => {
    if (!brief) return;
    if (stageId <= 3) handleTabChange('breakdown');
    else if (stageId === 4) handleTabChange('questions');
    else if (stageId === 5) handleTabChange('deliverables');
    else handleTabChange('final');
    setActiveStage(stageId);
  };

  const handleReset = () => {
    setBrief(null);
    setOriginalSnapshot('');
    setMessage('');
    setProjectType('Auto-detect');
    setExclusions([]);
    setActiveSampleId(null);
    setCustomBriefText(null);
    setHighlightQuote('');
    setReplyFeedback(null);
    setError('');
    setActiveStage(1);
    setActiveTab('breakdown');
  };

  // Structured state mutators (any edit keeps summary counters consistent)
  const mutateBrief = (updater) => {
    setBrief((prev) => {
      if (!prev) return prev;
      return updater(prev);
    });
  };

  const handleAddExclusion = (text) => {
    setExclusions((prev) => (prev.includes(text) ? prev : [...prev, text]));
    if (brief) {
      mutateBrief((prev) => ({
        ...prev,
        agreedExclusions: prev.agreedExclusions.includes(text)
          ? prev.agreedExclusions
          : [...prev.agreedExclusions, text]
      }));
    }
  };

  const handleRemoveExclusion = (idx) => {
    const removed = exclusions[idx];
    setExclusions((prev) => prev.filter((_, i) => i !== idx));
    if (removed && brief) {
      mutateBrief((prev) => ({
        ...prev,
        agreedExclusions: (prev.agreedExclusions || []).filter((item) => item !== removed)
      }));
    }
  };

  const handleUpdateWithReply = async (clientReply) => {
    if (!brief) return;
    setIsUpdatingReply(true);
    setReplyFeedback(null);
    try {
      const res = await fetch(`${API_BASE}/api/update-with-reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentBrief: { ...brief, originalMessage: originalSnapshot },
          clientReply
        })
      });
      const text = await res.text();
      let data = {};
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        throw new Error(res.ok ? 'Received an unexpected response from the server.' : `Server error (${res.status}).`);
      }
      if (!res.ok) throw new Error(data?.error || 'Could not process reply.');

      mutateBrief((prev) => {
        const nextClear = [...prev.clearRequirements, ...(data.addedRequirements || [])];
        const nextMissing = data.remainingMissing ?? prev.missingDetails;
        const article = /^[aeiou]/i.test(prev.projectType || '') ? 'an' : 'a';
        const nextSummary = `Updated draft for ${article} ${prev.projectType}. ${nextClear.length} requirement(s) confirmed so far, with ${prev.ambiguousStatements.length} vague phrase(s) flagged and ${nextMissing.length} pending decision(s) remaining.`;
        return {
          ...prev,
          projectSummary: nextSummary,
          clearRequirements: nextClear,
          missingDetails: nextMissing,
          clientQuestions: data.updatedQuestions ?? prev.clientQuestions,
          changeAlerts: [...(prev.changeAlerts || []), ...(data.changeAlerts || [])]
        };
      });
      setReplyFeedback(data);
    } catch (err) {
      setReplyFeedback({ summary: err.message || 'Could not apply reply right now.', changeAlerts: [] });
    } finally {
      setIsUpdatingReply(false);
    }
  };

  const handleSaveToHistory = () => {
    if (!brief) return;
    const entry = {
      id: `brief-${Date.now()}`,
      savedAt: new Date().toISOString(),
      originalMessage: originalSnapshot || message,
      customBriefText,
      brief
    };
    persistSavedBriefs([entry, ...savedBriefs].slice(0, 20));
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleLoadFromHistory = (entry) => {
    setMessage(entry.originalMessage);
    setOriginalSnapshot(entry.originalMessage);
    setBrief(entry.brief);
    setProjectType(entry.brief?.projectType || 'Auto-detect');
    setExclusions(entry.brief?.agreedExclusions || []);
    setCustomBriefText(entry.customBriefText ?? null);
    setActiveTab('breakdown');
    setActiveStage(3);
    setHighlightQuote('');
    setHistoryOpen(false);
  };

  const handleDeleteFromHistory = (id) => {
    persistSavedBriefs(savedBriefs.filter((item) => item.id !== id));
  };

  const openQuestionsCount = brief ? brief.clientQuestions.filter((q) => !q.answered).length : 0;

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        activeStage={activeStage}
        engineInfo={engineInfo}
        savedCount={savedBriefs.length}
        hasBrief={!!brief}
        onOpenHistory={() => setHistoryOpen(true)}
        onReset={handleReset}
        onStageClick={handleStageClick}
      />

      <main className="mx-auto w-full max-w-[1380px] flex-1 px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Pane: Input / Original Source Reference */}
          <div className="lg:col-span-5 xl:col-span-4">
            <InputPanel
              message={message}
              setMessage={setMessage}
              projectType={projectType}
              setProjectType={setProjectType}
              exclusions={exclusions}
              onAddExclusion={handleAddExclusion}
              onRemoveExclusion={handleRemoveExclusion}
              onAnalyze={() => runAnalysis()}
              isAnalyzing={isAnalyzing}
              analyzeStepText={analyzeStepText}
              hasBrief={!!brief}
              highlightQuote={highlightQuote}
              onClearHighlight={() => setHighlightQuote('')}
              onLoadSample={handleLoadSample}
              error={error}
            />
          </div>

          {/* Right Pane: Empty State or Structured Analysis Tabs */}
          <div className="lg:col-span-7 xl:col-span-8 min-w-0">
            {!brief ? (
              <EmptyState onSelectAndAnalyze={handleSelectAndAnalyze} />
            ) : (
              <div className="space-y-4">
                {/* Summary Strip */}
                <div className="no-print bb-card p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-bold tracking-tight text-ink">
                        {brief.projectType}
                      </h2>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                          brief.mode === 'gemini'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                            : 'border-amber-200 bg-amber-50 text-amber-800'
                        }`}
                      >
                        {brief.mode === 'gemini' ? (
                          <>
                            <Sparkles className="h-3 w-3" /> Gemini AI
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="h-3 w-3" /> Smart Offline Draft
                          </>
                        )}
                      </span>
                    </div>
                    <p className="text-xs text-ink-muted mt-0.5 line-clamp-2">
                      {brief.projectSummary}
                    </p>
                  </div>

                  {/* Quick metric chips */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                    <span className="rounded-md bg-emerald-50 border border-emerald-200 px-2 py-1 text-emerald-800">
                      {brief.clearRequirements.length} Confirmed
                    </span>
                    <span className="rounded-md bg-amber-50 border border-amber-200 px-2 py-1 text-amber-800">
                      {brief.ambiguousStatements.length} Ambiguous
                    </span>
                    <span className="rounded-md bg-red-50 border border-red-200 px-2 py-1 text-red-800">
                      {brief.missingDetails.length} Missing
                    </span>
                  </div>
                </div>

                {/* Tab Navigation */}
                <div
                  role="tablist"
                  aria-label="Brief workspace tabs"
                  className="no-print flex items-center gap-1 overflow-x-auto rounded-xl border border-line bg-[#EFECE5] p-1"
                >
                  {TABS.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        id={`tab-${tab.id}`}
                        role="tab"
                        aria-selected={isActive}
                        type="button"
                        onClick={() => handleTabChange(tab.id)}
                        className={`flex shrink-0 flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
                          isActive
                            ? 'bg-surface text-ink shadow-sm'
                            : 'text-ink-secondary hover:text-ink'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{tab.label}</span>
                        {tab.id === 'questions' && openQuestionsCount > 0 && (
                          <span
                            className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                              isActive
                                ? 'bg-tealbrand-soft text-tealbrand'
                                : 'bg-[#E2DED5] text-ink-secondary'
                            }`}
                          >
                            {openQuestionsCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Active Tab Body */}
                {activeTab === 'breakdown' && (
                  <BreakdownTab
                    brief={brief}
                    highlightQuote={highlightQuote}
                    onSelectQuote={(q) => setHighlightQuote((prev) => (prev === q ? '' : q))}
                    onAddRequirement={(text) =>
                      mutateBrief((prev) => ({
                        ...prev,
                        clearRequirements: [
                          ...prev.clearRequirements,
                          {
                            id: `req-user-${Date.now()}`,
                            item: text,
                            sourceQuote: '',
                            confidence: 'Added by developer'
                          }
                        ]
                      }))
                    }
                    onUpdateRequirement={(id, value) =>
                      mutateBrief((prev) => ({
                        ...prev,
                        clearRequirements: prev.clearRequirements.map((r) =>
                          r.id === id ? { ...r, item: value } : r
                        )
                      }))
                    }
                    onDeleteRequirement={(id) =>
                      mutateBrief((prev) => ({
                        ...prev,
                        clearRequirements: prev.clearRequirements.filter((r) => r.id !== id)
                      }))
                    }
                    onDeleteMissing={(id) =>
                      mutateBrief((prev) => ({
                        ...prev,
                        missingDetails: prev.missingDetails.filter((m) => m.id !== id)
                      }))
                    }
                  />
                )}

                {activeTab === 'questions' && (
                  <QuestionsTab
                    brief={brief}
                    activeSampleId={activeSampleId}
                    onToggleQuestionSelect={(id) =>
                      mutateBrief((prev) => ({
                        ...prev,
                        clientQuestions: prev.clientQuestions.map((q) =>
                          q.id === id ? { ...q, selected: !q.selected } : q
                        )
                      }))
                    }
                    onUpdateQuestion={(id, text) =>
                      mutateBrief((prev) => ({
                        ...prev,
                        clientQuestions: prev.clientQuestions.map((q) =>
                          q.id === id ? { ...q, question: text } : q
                        )
                      }))
                    }
                    onAddQuestion={(question, importance) =>
                      mutateBrief((prev) => ({
                        ...prev,
                        clientQuestions: [
                          ...prev.clientQuestions,
                          {
                            id: `q-user-${Date.now()}`,
                            question,
                            importance,
                            reason: 'Added manually by developer.',
                            relatedTopic: 'Custom clarification',
                            selected: true,
                            answered: false,
                            answer: ''
                          }
                        ]
                      }))
                    }
                    onDeleteQuestion={(id) =>
                      mutateBrief((prev) => ({
                        ...prev,
                        clientQuestions: prev.clientQuestions.filter((q) => q.id !== id)
                      }))
                    }
                    onUpdateWithReply={handleUpdateWithReply}
                    isUpdatingReply={isUpdatingReply}
                    replyFeedback={replyFeedback}
                  />
                )}

                {activeTab === 'deliverables' && (
                  <DeliverablesTab
                    brief={brief}
                    onToggleDeliverable={(id) =>
                      mutateBrief((prev) => ({
                        ...prev,
                        deliverablesChecklist: prev.deliverablesChecklist.map((d) =>
                          d.id === id ? { ...d, checked: !d.checked } : d
                        )
                      }))
                    }
                    onUpdateDeliverable={(id, patch) =>
                      mutateBrief((prev) => ({
                        ...prev,
                        deliverablesChecklist: prev.deliverablesChecklist.map((d) =>
                          d.id === id ? { ...d, ...patch } : d
                        )
                      }))
                    }
                    onAddDeliverable={(task, doneWhen) =>
                      mutateBrief((prev) => ({
                        ...prev,
                        deliverablesChecklist: [
                          ...prev.deliverablesChecklist,
                          { id: `del-user-${Date.now()}`, task, doneWhen, checked: false }
                        ]
                      }))
                    }
                    onDeleteDeliverable={(id) =>
                      mutateBrief((prev) => ({
                        ...prev,
                        deliverablesChecklist: prev.deliverablesChecklist.filter((d) => d.id !== id)
                      }))
                    }
                    onAddExclusion={handleAddExclusion}
                    onDeleteExclusion={(idx) =>
                      mutateBrief((prev) => ({
                        ...prev,
                        agreedExclusions: prev.agreedExclusions.filter((_, i) => i !== idx)
                      }))
                    }
                  />
                )}

                {activeTab === 'final' && (
                  <FinalBriefTab
                    brief={brief}
                    originalMessage={originalSnapshot || message}
                    customBriefText={customBriefText}
                    setCustomBriefText={setCustomBriefText}
                    onSaveToHistory={handleSaveToHistory}
                    savedNotice={savedNotice}
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="no-print border-t border-line bg-surface/60 py-3.5 text-center text-xs text-ink-muted">
        <div className="mx-auto max-w-[1380px] px-4 flex flex-wrap items-center justify-between gap-2">
          <span>
            <strong className="text-ink-secondary">Specora</strong> · Built for Build with Bold Hackathon (Round 2)
          </span>
          <span>Tejaswi Chagam Reddy · B V Raju Institute of Technology</span>
        </div>
      </footer>

      <HistoryDrawer
        isOpen={historyOpen}
        items={savedBriefs}
        onClose={() => setHistoryOpen(false)}
        onLoad={handleLoadFromHistory}
        onDelete={handleDeleteFromHistory}
      />
    </div>
  );
}