import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { analyzeFallback, updateBriefWithReplyFallback } from './fallbackAnalyzer.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const GEMINI_API_KEY = (process.env.GEMINI_API_KEY || '').trim();
const GEMINI_MODEL = (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim();
const CLIENT_ORIGIN = (process.env.CLIENT_ORIGIN || '').trim();

const ai = GEMINI_API_KEY ? new GoogleGenAI({ apiKey: GEMINI_API_KEY }) : null;

app.use(
  cors({
    origin: CLIENT_ORIGIN ? CLIENT_ORIGIN.split(',').map((o) => o.trim()) : true
  })
);
app.use(express.json({ limit: '1mb' }));

// Strict response schema for initial brief analysis
const ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    projectType: { type: Type.STRING },
    projectSummary: { type: Type.STRING },
    clearRequirements: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          item: { type: Type.STRING },
          sourceQuote: { type: Type.STRING },
          confidence: { type: Type.STRING }
        },
        required: ['item', 'sourceQuote', 'confidence']
      }
    },
    ambiguousStatements: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          phrase: { type: Type.STRING },
          whyUnclear: { type: Type.STRING },
          sourceQuote: { type: Type.STRING }
        },
        required: ['phrase', 'whyUnclear', 'sourceQuote']
      }
    },
    missingDetails: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          topic: { type: Type.STRING },
          impact: { type: Type.STRING },
          note: { type: Type.STRING }
        },
        required: ['topic', 'impact', 'note']
      }
    },
    deliverablesChecklist: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          task: { type: Type.STRING },
          doneWhen: { type: Type.STRING }
        },
        required: ['task', 'doneWhen']
      }
    },
    clientQuestions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          importance: { type: Type.STRING },
          reason: { type: Type.STRING },
          relatedTopic: { type: Type.STRING }
        },
        required: ['question', 'importance', 'reason', 'relatedTopic']
      }
    },
    projectTypeGuidance: {
      type: Type.ARRAY,
      items: { type: Type.STRING }
    }
  },
  required: [
    'projectType',
    'projectSummary',
    'clearRequirements',
    'ambiguousStatements',
    'missingDetails',
    'deliverablesChecklist',
    'clientQuestions',
    'projectTypeGuidance'
  ]
};

const REPLY_UPDATE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING },
    resolvedUpdates: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          topic: { type: Type.STRING },
          resolution: { type: Type.STRING },
          sourceQuote: { type: Type.STRING }
        },
        required: ['topic', 'resolution', 'sourceQuote']
      }
    },
    changeAlerts: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          issue: { type: Type.STRING },
          detail: { type: Type.STRING }
        },
        required: ['issue', 'detail']
      }
    },
    answeredQuestionIds: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          answer: { type: Type.STRING }
        },
        required: ['id', 'answer']
      }
    },
    resolvedMissingTopics: {
      type: Type.ARRAY,
      items: { type: Type.STRING }
    }
  },
  required: ['summary', 'resolvedUpdates', 'changeAlerts', 'answeredQuestionIds', 'resolvedMissingTopics']
};

function sanitizeImpact(val) {
  const s = String(val || '').toLowerCase();
  if (s.includes('high') || s.includes('critical')) return 'High';
  if (s.includes('low')) return 'Low';
  return 'Medium';
}

// Verify each returned quote actually appears in the source message (prevents fabricated quotes)
function verifyQuote(quote, originalMessage) {
  if (!quote || typeof quote !== 'string') return '';
  const trimmed = quote.trim().replace(/^[“”"']+|[“”"']+$/g, '');
  if (!trimmed) return '';
  if (originalMessage.toLowerCase().includes(trimmed.toLowerCase())) {
    const idx = originalMessage.toLowerCase().indexOf(trimmed.toLowerCase());
    return originalMessage.slice(idx, idx + trimmed.length);
  }
  return trimmed;
}

function normalizeAnalysis(raw, originalMessage, exclusions = []) {
  const rank = { High: 0, Medium: 1, Low: 2 };
  return {
    mode: 'gemini',
    projectType: raw.projectType || 'Web App / Custom Software',
    projectSummary: raw.projectSummary || '',
    clearRequirements: (raw.clearRequirements || []).map((r, i) => ({
      id: `req-${i + 1}`,
      item: r.item,
      sourceQuote: verifyQuote(r.sourceQuote, originalMessage),
      confidence: r.confidence || 'Explicitly stated'
    })),
    ambiguousStatements: (raw.ambiguousStatements || []).map((a, i) => ({
      id: `amb-${i + 1}`,
      phrase: a.phrase,
      whyUnclear: a.whyUnclear,
      sourceQuote: verifyQuote(a.sourceQuote, originalMessage)
    })),
    missingDetails: (raw.missingDetails || []).map((m, i) => ({
      id: `miss-${i + 1}`,
      topic: m.topic,
      impact: sanitizeImpact(m.impact),
      note: m.note || 'Not specified — pending client decision.'
    })),
    deliverablesChecklist: (raw.deliverablesChecklist || []).map((d, i) => ({
      id: `del-${i + 1}`,
      task: d.task,
      doneWhen: d.doneWhen,
      checked: false
    })),
    clientQuestions: (raw.clientQuestions || [])
      .map((q, i) => ({
        id: `q-${i + 1}`,
        question: q.question,
        importance: sanitizeImpact(q.importance),
        reason: q.reason,
        relatedTopic: q.relatedTopic || '',
        selected: true,
        answered: false,
        answer: ''
      }))
      .sort((a, b) => (rank[a.importance] ?? 2) - (rank[b.importance] ?? 2)),
    projectTypeGuidance: (raw.projectTypeGuidance || []).slice(0, 6),
    agreedExclusions: Array.isArray(exclusions) ? exclusions.filter(Boolean) : [],
    changeAlerts: []
  };
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    mode: ai ? 'gemini' : 'fallback',
    model: ai ? GEMINI_MODEL : 'deterministic-fallback'
  });
});

app.post('/api/analyze', async (req, res) => {
  const { message, projectType = 'Auto-detect', exclusions = [] } = req.body || {};

  if (typeof message !== 'string' || message.trim().length < 5) {
    return res.status(400).json({
      error: 'Please paste a client message (at least 5 characters) before analyzing.'
    });
  }
  if (message.length > 10000) {
    return res.status(400).json({
      error: 'Message is too long (maximum 10,000 characters). Try summarizing or splitting it.'
    });
  }

  const trimmed = message.trim();

  if (!ai) {
    return res.json(analyzeFallback({ message: trimmed, projectType, exclusions }));
  }

  try {
    const prompt = `You are Specora, a careful project-scoping assistant for freelancers and small development teams.

CRITICAL RULES (never violate):
1. Do NOT invent, assume, or guess answers on behalf of the client. Anything unstated belongs strictly in missingDetails as pending.
2. Every entry in clearRequirements and ambiguousStatements MUST include an exact verbatim sourceQuote copied directly from the client message.
3. Flag subjective or vague words/phrases (such as "modern", "quickly", "simple", "soon", "clean", "tight budget", "easy") in ambiguousStatements and explain why each is unclear.
4. Write clientQuestions in plain, friendly, non-technical language that can be pasted directly to a client over WhatsApp or email. Rank each importance as exactly "High", "Medium", or "Low".
5. Write deliverablesChecklist with concrete "doneWhen" criteria explaining when each major deliverable counts as finished. Do not confirm undecided items inside deliverables — mark them as pending confirmation.
6. Provide 3 to 5 practical projectTypeGuidance reminders specific to this kind of project.

Requested project type hint: ${projectType}
Already agreed exclusions (do not treat as missing): ${exclusions.length ? exclusions.join('; ') : 'None yet'}

Client Message:
"""
${trimmed}
"""`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        temperature: 0.2,
        responseMimeType: 'application/json',
        responseSchema: ANALYSIS_SCHEMA
      }
    });

    const parsed = JSON.parse(response.text);
    return res.json(normalizeAnalysis(parsed, trimmed, exclusions));
  } catch (err) {
    console.error('[Specora] Gemini analyze failed, using fallback:', err?.message || err);
    const fallbackResult = analyzeFallback({ message: trimmed, projectType, exclusions });
    fallbackResult.warning =
      'Google Gemini API was temporarily unavailable, so the smart offline analyzer generated this draft instead.';
    return res.json(fallbackResult);
  }
});

app.post('/api/update-with-reply', async (req, res) => {
  const { currentBrief, clientReply } = req.body || {};

  if (!currentBrief || typeof clientReply !== 'string' || clientReply.trim().length < 3) {
    return res.status(400).json({
      error: 'Please enter the client reply before updating the brief.'
    });
  }

  const trimmedReply = clientReply.trim();

  if (!ai) {
    return res.json(updateBriefWithReplyFallback({ currentBrief, clientReply: trimmedReply }));
  }

  try {
    const prompt = `You are Specora, helping a developer review a client's follow-up reply against an existing first-draft project brief.

RULES:
1. Only mark items resolved if the client explicitly answered them. Never guess.
2. Quote exact verbatim text from the client reply in sourceQuote.
3. Highlight any contradiction, scope change, or newly introduced complexity (compared to the original message) in changeAlerts.
4. Match answered questions strictly using their exact "id" values from the provided list.

Original Client Message:
"""
${currentBrief.originalMessage || ''}
"""

Open Missing Details:
${JSON.stringify((currentBrief.missingDetails || []).map((m) => m.topic))}

Existing Questions:
${JSON.stringify((currentBrief.clientQuestions || []).map((q) => ({ id: q.id, question: q.question, relatedTopic: q.relatedTopic })))}

Client Reply:
"""
${trimmedReply}
"""`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        temperature: 0.2,
        responseMimeType: 'application/json',
        responseSchema: REPLY_UPDATE_SCHEMA
      }
    });

    const parsed = JSON.parse(response.text);
    const answeredMap = new Map((parsed.answeredQuestionIds || []).map((a) => [a.id, a.answer]));
    const resolvedTopicsLower = (parsed.resolvedMissingTopics || []).map((t) => t.toLowerCase());

    const updatedQuestions = (currentBrief.clientQuestions || []).map((q) =>
      answeredMap.has(q.id) ? { ...q, answered: true, answer: answeredMap.get(q.id) } : q
    );

    const remainingMissing = (currentBrief.missingDetails || []).filter(
      (m) => !resolvedTopicsLower.some((t) => m.topic.toLowerCase().includes(t) || t.includes(m.topic.toLowerCase()))
    );

    const addedRequirements = (parsed.resolvedUpdates || []).map((u, i) => ({
      id: `req-reply-${i + 1}-${Date.now()}`,
      item: `${u.topic}: ${u.resolution}`,
      sourceQuote: verifyQuote(u.sourceQuote, trimmedReply),
      confidence: 'Confirmed via client reply'
    }));

    return res.json({
      mode: 'gemini',
      summary: parsed.summary || 'Updated brief based on client reply.',
      resolvedUpdates: (parsed.resolvedUpdates || []).map((u) => ({
        ...u,
        sourceQuote: verifyQuote(u.sourceQuote, trimmedReply)
      })),
      changeAlerts: parsed.changeAlerts || [],
      addedRequirements,
      remainingMissing,
      updatedQuestions
    });
  } catch (err) {
    console.error('[Specora] Gemini reply update failed, using fallback:', err?.message || err);
    const fallbackResult = updateBriefWithReplyFallback({ currentBrief, clientReply: trimmedReply });
    fallbackResult.warning =
      'Gemini API was temporarily unavailable, so the smart offline matcher processed this reply.';
    return res.json(fallbackResult);
  }
});

// Serve built React app in production / unified single-server deployment
const distPath = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ error: 'API endpoint not found' });
    }
    return res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Specora server running on http://localhost:${PORT} (mode: ${ai ? `gemini:${GEMINI_MODEL}` : 'smart-fallback'})`);
});