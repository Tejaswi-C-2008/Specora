// Deterministic, quote-grounded fallback analyzer used when GEMINI_API_KEY is not configured
// or if the Gemini API call fails temporarily. Never invents confirmed requirements.

const AMBIGUOUS_LEXICON = [
  { term: 'modern', why: 'Design style varies widely (minimalist, editorial, bold, dark-mode). Share 2–3 reference sites to align.' },
  { term: 'quickly', why: 'No concrete target date — "quickly" could mean 3 days or 3 weeks.' },
  { term: 'soon', why: 'Unfixed timeline creates mismatched expectations during development and testing.' },
  { term: 'asap', why: 'Urgent wording without a calendar deadline or phased launch date.' },
  { term: 'urgent', why: 'Priority level is stated, but exact delivery date and review turnaround are missing.' },
  { term: 'simple', why: '"Simple" often hides expected basics (e.g., undo, validation, search, or mobile layout).' },
  { term: 'basic', why: 'Need to define the exact minimum feature list included in version 1.' },
  { term: 'clean', why: 'Subjective visual description — confirm typography, spacing, and brand color preferences.' },
  { term: 'nice', why: 'Subjective aesthetic goal with no measurable acceptance criteria.' },
  { term: 'attractive', why: 'Visual taste varies; request brand guidelines or reference examples.' },
  { term: 'professional', why: 'Clarify tone, layout structure, and target audience expectations.' },
  { term: 'easy', why: 'Ease of use depends on who the end users are and which flows matter most.' },
  { term: 'user-friendly', why: 'Clarify target audience, accessibility needs, and device priorities.' },
  { term: 'fast', why: 'Unclear whether this refers to delivery speed or page-load performance targets.' },
  { term: 'tight', why: 'Implies a constrained budget/timeline without giving a specific cap or priority trade-offs.' },
  { term: 'affordable', why: 'No numeric budget range specified to decide custom build vs. off-the-shelf tools.' },
  { term: 'cheap', why: 'Budget boundary is unstated; scope should match what is realistically affordable.' },
  { term: 'scalable', why: 'Expected user volume (100 vs. 100,000 users) drastically changes architecture cost.' },
  { term: 'secure', why: 'Security scope is undefined (basic HTTPS, login/roles, payment compliance, backups).' },
  { term: 'seamless', why: 'Clarify exact user flow expectations and any third-party integrations needed.' },
  { term: 'a few', why: 'Unbounded quantity — confirm exact count of pages, items, or user roles.' },
  { term: 'some', why: 'Vague scope marker — list the exact items expected.' },
  { term: 'etc', why: 'Open-ended wording risks unpriced scope creep later in the project.' },
  { term: 'maybe', why: 'Uncertain requirement — decide whether it belongs in v1 or future scope.' },
  { term: 'around', why: 'Approximate figure or date should be confirmed before quoting.' },
  { term: 'like amazon', why: 'Comparison to a massive platform leaves core v1 scope undefined.' },
  { term: 'like uber', why: 'Need to narrow down which specific core workflow is needed first.' },
  { term: 'small team', why: 'Clarify exact number of users, seats, and whether login/permissions are required.' }
];

const PROJECT_TEMPLATES = {
  'E-commerce Store': {
    match: /(shop|store|e-?commerce|cart|checkout|product|sell|order|catalog|buy|bakery|restaurant|menu)/i,
    isStrong: /(shop|store|e-?commerce|cart|checkout|order tracking|buy online)/i,
    guidance: [
      'Confirm online payment methods (UPI, cards, Cash on Delivery) and who owns the merchant gateway account.',
      'Clarify what "order tracking" actually means: simple status label vs. live courier tracking link.',
      'Decide who supplies product photos, descriptions, prices, tax rules, and stock updates.',
      'Check if an admin panel is needed to add products, change prices, and manage orders.'
    ],
    missing: [
      { topic: 'Payment method & checkout flow', impact: 'High', question: 'Do customers need to pay online (UPI, card, Stripe/Razorpay), Cash on Delivery, or both?', reason: 'Determines gateway setup, legal/merchant keys, and checkout effort.' },
      { topic: 'Order tracking depth', impact: 'High', question: 'For order tracking, is showing status updates (Placed / Packed / Delivered) enough, or do you need live courier integration?', reason: 'Prevents assuming a simple status screen when live tracking is expected.' },
      { topic: 'Content & product assets owner', impact: 'High', question: 'Who will provide the product photos, descriptions, prices, and logo — and when will they be ready?', reason: 'Missing assets commonly stall launches and force dummy content.' },
      { topic: 'Admin dashboard & inventory', impact: 'Medium', question: 'Do you need an admin panel to add/edit products and update order statuses yourself?', reason: 'Adds separate authentication and management screens to the scope.' },
      { topic: 'Shipping, taxes & returns', impact: 'Medium', question: 'How should delivery charges, taxes/GST, and cancellations or refunds be handled?', reason: 'Changes checkout calculations and post-order workflows.' }
    ],
    deliverables: [
      { task: 'Storefront & product listing page', doneWhen: 'All agreed product categories/items display cleanly with confirmed images and prices on mobile and desktop.' },
      { task: 'Shopping cart flow', doneWhen: 'Users can add, update quantities, remove items, and see an accurate subtotal before checkout.' },
      { task: 'Checkout & order confirmation (pending payment decision)', doneWhen: 'Confirmed payment mode completes cleanly and creates an order record with confirmation message.' }
    ]
  },
  'Canvas / Drawing App': {
    match: /(canvas|draw|drawing|sketch|whiteboard|paint|pen|eraser|brush)/i,
    isStrong: /(canvas|draw|drawing|sketch|whiteboard)/i,
    guidance: [
      'List exact drawing tools needed in v1: pen, eraser, colors, brush size, shapes, text, undo/redo.',
      'Clarify whether drawings need to be exported (PNG/SVG/PDF) or saved to a server/browser.',
      'Ask whether users need layers, zoom/pan, or real-time collaboration.',
      'Confirm target devices (desktop mouse vs. tablet stylus/touch support).'
    ],
    missing: [
      { topic: 'Core drawing controls (undo/redo, colors, shapes)', impact: 'High', question: 'Besides pen and eraser, do you need undo/redo, color picker, brush sizes, shapes, or layers in version 1?', reason: 'Prevents leaving out expected essentials like undo that force rework later.' },
      { topic: 'Saving & image export', impact: 'High', question: 'Should users be able to download drawings as PNG/SVG or save projects in the browser/cloud?', reason: 'Determines whether local state is enough or storage/export libraries are needed.' },
      { topic: 'Collaboration & accounts', impact: 'High', question: 'Does your team draw separately on their own device, or collaborate live on the same canvas with logins?', reason: 'Real-time multi-user sync significantly changes backend architecture and timeline.' },
      { topic: 'Touch / stylus & mobile support', impact: 'Medium', question: 'Will people mainly use a desktop mouse, laptop trackpad, or tablet/touchscreen stylus?', reason: 'Touch gestures and pressure sensitivity require extra canvas input handling.' }
    ],
    deliverables: [
      { task: 'Interactive drawing canvas', doneWhen: 'Users can draw smooth freehand strokes with the requested pen and erase strokes accurately on supported devices.' },
      { task: 'Tool controls bar', doneWhen: 'Switching between confirmed tools updates cursor and stroke behavior immediately with clear active states.' },
      { task: 'Canvas reset / export (pending decision)', doneWhen: 'Agreed clear, undo, or export actions execute without losing unintended work.' }
    ]
  },
  'Business / Marketing Website': {
    match: /(website|site|landing page|bakery|cafe|clinic|agency|portfolio|brochure|menu|contact us|company)/i,
    isStrong: /(bakery|cafe|menu|contact us|landing page|portfolio|business website)/i,
    guidance: [
      'Confirm the exact number of pages/sections (e.g., Home, Menu/Services, About, Contact).',
      'Ask who supplies copywriting, photos, logo, and brand colors.',
      'Clarify where contact form submissions should go (email, WhatsApp, or database).',
      'Confirm domain, hosting account ownership, and basic SEO expectations.'
    ],
    missing: [
      { topic: 'Exact page list & sections', impact: 'High', question: 'Which exact pages or sections do you need (e.g., Home, Menu/Services, About, Gallery, Contact)?', reason: 'Defines design and development volume before quoting.' },
      { topic: 'Text, photos & brand assets', impact: 'High', question: 'Will you provide the logo, brand colors, photos, and final text, or should we plan a content step?', reason: 'Prevents waiting on missing content at launch time.' },
      { topic: 'Contact / inquiry handling', impact: 'Medium', question: 'Where should contact form messages go — your email, a WhatsApp button, or a saved dashboard?', reason: 'Determines whether a backend email service or simple link is sufficient.' },
      { topic: 'Domain & hosting setup', impact: 'Medium', question: 'Do you already own a domain name and hosting, or do you need help setting them up?', reason: 'Affects launch handoff and recurring hosting costs.' }
    ],
    deliverables: [
      { task: 'Responsive website layout', doneWhen: 'All agreed sections render cleanly across mobile, tablet, and desktop widths with real content.' },
      { task: 'Navigation & primary call-to-action', doneWhen: 'Visitors can reach key sections (such as Menu/Services and Contact) in one click.' },
      { task: 'Contact section / form (pending routing decision)', doneWhen: 'Submitting valid details confirms receipt and delivers to the agreed destination.' }
    ]
  },
  'Web App / Custom Software': {
    match: /(app|platform|portal|dashboard|system|tool|saas|booking|tracker|management)/i,
    isStrong: /(portal|dashboard|saas|management system|booking)/i,
    guidance: [
      'Define all user roles (e.g., guest, member, admin) and what each role can view or edit.',
      'Confirm authentication requirements (email/password, Google login, or no login).',
      'Identify where data is stored and whether CSV/PDF exports or notifications are needed.',
      'Agree on what counts as "finished" for version 1 vs. later phases.'
    ],
    missing: [
      { topic: 'User roles & login requirements', impact: 'High', question: 'Who will use the app, and do different roles (like admin vs. regular user) need separate logins and permissions?', reason: 'Role-based access affects every screen and API endpoint.' },
      { topic: 'Core data & persistence', impact: 'High', question: 'What information must be saved permanently, and should users be able to edit, delete, or export it?', reason: 'Defines database schema and backup expectations.' },
      { topic: 'Notifications & integrations', impact: 'Medium', question: 'Does the app need email/SMS alerts or connections to any existing tools you already use?', reason: 'Third-party APIs add credentials, testing, and cost considerations.' }
    ],
    deliverables: [
      { task: 'Core interactive workflow', doneWhen: 'Users can complete the primary task end-to-end with clear validation and feedback states.' },
      { task: 'Responsive UI & error handling', doneWhen: 'Empty, loading, and error states display cleanly on desktop and mobile screens.' }
    ]
  }
};

function makeId(prefix, index) {
  return `${prefix}-${index + 1}`;
}

function splitSentences(raw) {
  return raw
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 4);
}

function detectProjectType(message, requestedType) {
  if (requestedType && requestedType !== 'Auto-detect') {
    return requestedType;
  }
  const orderedKeys = [
    'Canvas / Drawing App',
    'E-commerce Store',
    'Business / Marketing Website',
    'Web App / Custom Software'
  ];
  for (const key of orderedKeys) {
    if (PROJECT_TEMPLATES[key].isStrong.test(message)) return key;
  }
  for (const key of orderedKeys) {
    if (PROJECT_TEMPLATES[key].match.test(message)) return key;
  }
  return 'Web App / Custom Software';
}

function findTemplate(projectType) {
  if (PROJECT_TEMPLATES[projectType]) return PROJECT_TEMPLATES[projectType];
  if (/e-?comm|shop|store/i.test(projectType)) return PROJECT_TEMPLATES['E-commerce Store'];
  if (/canvas|draw/i.test(projectType)) return PROJECT_TEMPLATES['Canvas / Drawing App'];
  if (/business|market|portfolio|site/i.test(projectType)) return PROJECT_TEMPLATES['Business / Marketing Website'];
  return PROJECT_TEMPLATES['Web App / Custom Software'];
}

function findVerbatimSnippet(message, sentence, term) {
  const idx = message.toLowerCase().indexOf(sentence.toLowerCase());
  if (idx !== -1) {
    return message.slice(idx, idx + sentence.length).trim();
  }
  if (term) {
    const tIdx = message.toLowerCase().indexOf(term.toLowerCase());
    if (tIdx !== -1) {
      const start = Math.max(0, tIdx - 25);
      const end = Math.min(message.length, tIdx + term.length + 25);
      return message.slice(start, end).trim();
    }
  }
  return sentence;
}

function hasExplicitDeadline(text) {
  return /\b(\d+\s*(day|days|week|weeks|month|months)|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|\d{1,2}\/\d{1,2}|20\d{2}|by\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|next\s+week))\b/i.test(text);
}

function hasExplicitBudget(text) {
  return /(\$|₹|\brs\.?\s*\d+|\binr\b|\busd\b|\beur\b|\bbudget\s*(is|of|:|around)?\s*[\d₹$])/i.test(text);
}

function articleFor(phrase) {
  return /^[aeiou]/i.test(String(phrase || '').trim()) ? 'an' : 'a';
}

export function analyzeFallback({ message, projectType = 'Auto-detect', exclusions = [] }) {
  const cleaned = message.trim();
  const sentences = splitSentences(cleaned);
  const detectedType = detectProjectType(cleaned, projectType);
  const template = findTemplate(detectedType);

  // Extract clear stated items directly grounded in verbatim client lines
  const clearRequirements = [];
  const lowerAll = cleaned.toLowerCase();

  for (const sentence of sentences) {
    const clauseParts = sentence
      .split(/,\s*(?:and\s+)?|\s+and\s+/i)
      .map((c) => c.trim().replace(/^[.;:,\-\s]+|[.;:,\-\s]+$/g, ''))
      .filter((c) => c.length >= 6);

    const lowerSentence = sentence.toLowerCase();
    const isPurelyVague =
      /^(make it|keep it|build it|do it|need it)\s+(look\s+)?(modern|clean|simple|fast|quickly|nice|soon|urgent)/i.test(sentence) ||
      (clauseParts.length === 1 && /budget is tight/i.test(sentence));

    if (isPurelyVague && sentences.length > 1) continue;

    // Look up concrete request clause inside sentence
    let summarized = sentence
      .replace(/^(hi|hello|hey)[,!\s]*/i, '')
      .replace(/^(i need|we need|can you build|please build|build me|i want|we want)\s+/i, '')
      .trim();

    if (summarized.length > 110) {
      summarized = summarized.slice(0, 107).trim() + '...';
    }
    if (!summarized) continue;
    summarized = summarized.charAt(0).toUpperCase() + summarized.slice(1);

    const quote = findVerbatimSnippet(cleaned, sentence);
    clearRequirements.push({
      id: makeId('req', clearRequirements.length),
      item: summarized,
      sourceQuote: quote,
      confidence: AMBIGUOUS_LEXICON.some((a) => new RegExp(`\\b${a.term.replace(/\s+/g, '\\s+')}\\b`, 'i').test(lowerSentence))
        ? 'Partially stated — needs clarification'
        : 'Explicitly stated'
    });
  }

  if (clearRequirements.length === 0) {
    clearRequirements.push({
      id: 'req-1',
      item: cleaned.length > 110 ? cleaned.slice(0, 107).trim() + '...' : cleaned,
      sourceQuote: cleaned,
      confidence: 'Explicitly stated'
    });
  }

  // Detect ambiguous/confusing words with exact verbatim sentence quotes
  const ambiguousStatements = [];
  const seenTerms = new Set();

  for (const entry of AMBIGUOUS_LEXICON) {
    if (seenTerms.has(entry.term)) continue;
    const regex = new RegExp(`\\b${entry.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+')}\\b`, 'i');
    const matchedSentence = sentences.find((s) => regex.test(s));
    if (matchedSentence) {
      seenTerms.add(entry.term);
      const exactMatch = matchedSentence.match(regex)?.[0] || entry.term;
      ambiguousStatements.push({
        id: makeId('amb', ambiguousStatements.length),
        phrase: `"${exactMatch}"`,
        whyUnclear: entry.why,
        sourceQuote: findVerbatimSnippet(cleaned, matchedSentence, exactMatch)
      });
    }
  }

  // Identify missing details without inventing answers
  const missingDetails = [];
  const clientQuestions = [];

  for (const item of template.missing) {
    // Skip topics already clearly mentioned by the client
    const alreadyAnswered =
      (item.topic.toLowerCase().includes('payment') && /(upi|stripe|razorpay|paypal|cash on delivery|cod|card payment)/i.test(lowerAll)) ||
      (item.topic.toLowerCase().includes('export') && /(png|svg|pdf export|download as)/i.test(lowerAll)) ||
      (item.topic.toLowerCase().includes('page list') && /(home,\s*|about.*contact.*menu)/i.test(lowerAll));

    if (alreadyAnswered) continue;

    missingDetails.push({
      id: makeId('miss', missingDetails.length),
      topic: item.topic,
      impact: item.impact,
      note: 'Not specified in the client message — pending confirmation.'
    });

    clientQuestions.push({
      id: makeId('q', clientQuestions.length),
      question: item.question,
      importance: item.impact,
      reason: item.reason,
      relatedTopic: item.topic,
      selected: true,
      answered: false,
      answer: ''
    });
  }

  // Always check deadline & acceptance criteria
  if (!hasExplicitDeadline(cleaned)) {
    missingDetails.push({
      id: makeId('miss', missingDetails.length),
      topic: 'Exact launch deadline & milestones',
      impact: 'High',
      note: 'No concrete calendar date found — pending confirmation.'
    });
    clientQuestions.push({
      id: makeId('q', clientQuestions.length),
      question: 'What exact target date do you need the first version ready for review and final launch?',
      importance: 'High',
      reason: 'Prevents rushing testing or planning different schedules (e.g., 1 week vs. 3 weeks).',
      relatedTopic: 'Exact launch deadline & milestones',
      selected: true,
      answered: false,
      answer: ''
    });
  }

  if (!hasExplicitBudget(cleaned)) {
    missingDetails.push({
      id: makeId('miss', missingDetails.length),
      topic: 'Budget range & post-launch support',
      impact: 'Medium',
      note: 'No numeric budget or maintenance scope stated.'
    });
    clientQuestions.push({
      id: makeId('q', clientQuestions.length),
      question: 'What budget range are you targeting, and do you need ongoing updates/maintenance after launch?',
      importance: 'Medium',
      reason: 'Helps propose realistic v1 features and clarifies whether post-launch support is separate.',
      relatedTopic: 'Budget range & post-launch support',
      selected: true,
      answered: false,
      answer: ''
    });
  }

  // Turn top ambiguous terms into direct questions if not covered
  if (seenTerms.has('modern') || seenTerms.has('clean') || seenTerms.has('nice') || seenTerms.has('attractive')) {
    clientQuestions.push({
      id: makeId('q', clientQuestions.length),
      question: 'Could you share 2–3 reference websites or colors you like so we align on what the visual style should look like?',
      importance: 'Medium',
      reason: 'Turns subjective design words ("modern", "clean") into concrete examples.',
      relatedTopic: 'Visual design style',
      selected: true,
      answered: false,
      answer: ''
    });
  }

  // Sort questions High -> Medium -> Low
  const rank = { High: 0, Medium: 1, Low: 2 };
  clientQuestions.sort((a, b) => (rank[a.importance] ?? 2) - (rank[b.importance] ?? 2));

  // Build deliverables checklist
  const deliverablesChecklist = template.deliverables.map((d, idx) => ({
    id: makeId('del', idx),
    task: d.task,
    doneWhen: d.doneWhen,
    checked: false
  }));

  deliverablesChecklist.push({
    id: makeId('del', deliverablesChecklist.length),
    task: 'Cross-device QA & final handoff',
    doneWhen: 'Client tests agreed checklist items on mobile/desktop and confirms sign-off before deployment.',
    checked: false
  });

  // First-draft summary strictly reflecting what is known vs pending
  const projectSummary = `First-draft brief for ${articleFor(detectedType)} ${detectedType}. ${clearRequirements.length} point(s) were extracted from the client's original message, while ${ambiguousStatements.length} vague phrase(s) and ${missingDetails.length} missing detail(s) still require confirmation before development begins.`;

  return {
    mode: 'fallback',
    projectType: detectedType,
    projectSummary,
    clearRequirements,
    ambiguousStatements,
    missingDetails,
    deliverablesChecklist,
    clientQuestions,
    projectTypeGuidance: template.guidance,
    agreedExclusions: Array.isArray(exclusions) ? exclusions.filter(Boolean) : [],
    changeAlerts: []
  };
}

export function updateBriefWithReplyFallback({ currentBrief, clientReply }) {
  const reply = (clientReply || '').trim();
  const replySentences = splitSentences(reply);
  const lowerReply = reply.toLowerCase();

  const resolvedUpdates = [];
  const changeAlerts = [];
  const addedRequirements = [];

  const topicKeywords = [
    { match: /(upi|razorpay|stripe|paypal|cod|cash on delivery|card|online payment)/i, topic: /payment/i, label: 'Payment method' },
    { match: /(status label|live tracking|courier|shiprocket|delhivery|status update|placed,\s*packed|delivered)/i, topic: /tracking/i, label: 'Order tracking scope' },
    { match: /(i will send|we will provide|our team.*photo|logo|drive folder|by friday|by tomorrow|assets)/i, topic: /content|asset|photo|text/i, label: 'Content & assets owner' },
    { match: /(admin panel|cms|dashboard|no admin|manage products)/i, topic: /admin/i, label: 'Admin panel' },
    { match: /(undo|redo|layer|shape|color picker|brush|png|svg|export)/i, topic: /drawing|export|saving/i, label: 'Drawing tools & export' },
    { match: /(no login|with login|separate login|google login|\broles\b|real-?time|collaborat)/i, topic: /login|roles|collaborat/i, label: 'Auth & collaboration' },
    { match: /(\d+\s*(day|week|month)|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|\d{1,2}\/\d{1,2})/i, topic: /deadline|timeline|launch/i, label: 'Target deadline' },
    { match: /(\$|₹|\brs\.?\s*\d+|\binr\b|\busd\b|\beur\b|\bbudget\b)/i, topic: /budget/i, label: 'Budget range' },
    { match: /(\bpages?\b|\bhome\b|\babout\b|\bmenu\b|\bcontact\b|\bgallery\b|\bfaq\b)/i, topic: /page list|section/i, label: 'Pages & sections' },
    { match: /(reference|style|color|font|minimal|dark mode|light mode|warm)/i, topic: /design|style/i, label: 'Visual style' },
    { match: /(domain|hosting|vercel|godaddy|already own|need help)/i, topic: /domain|hosting/i, label: 'Domain & hosting' },
    { match: /(whatsapp|email|form|inbox)/i, topic: /contact|inquiry/i, label: 'Contact form destination' }
  ];

  const updatedQuestions = (currentBrief.clientQuestions || []).map((q) => ({ ...q }));
  const remainingMissing = [];

  const matchedTopics = new Set();

  for (const rule of topicKeywords) {
    if (rule.match.test(lowerReply)) {
      const sourceSentence = replySentences.find((s) => rule.match.test(s)) || reply;
      matchedTopics.add(rule.label);
      resolvedUpdates.push({
        topic: rule.label,
        resolution: sourceSentence,
        sourceQuote: findVerbatimSnippet(reply, sourceSentence)
      });

      // Mark matching question as answered
      for (const q of updatedQuestions) {
        if (rule.topic.test(q.relatedTopic || '') || rule.topic.test(q.question || '')) {
          q.answered = true;
          q.answer = sourceSentence;
        }
      }

      // Add as a confirmed requirement with reply source quote
      addedRequirements.push({
        id: `req-reply-${addedRequirements.length + 1}-${Date.now()}`,
        item: `${rule.label}: ${sourceSentence}`,
        sourceQuote: findVerbatimSnippet(reply, sourceSentence),
        confidence: 'Confirmed via client reply'
      });
    }
  }

  // Keep only unanswered missing details
  for (const m of currentBrief.missingDetails || []) {
    const isResolved = topicKeywords.some(
      (rule) => matchedTopics.has(rule.label) && rule.topic.test(m.topic || '')
    );
    if (!isResolved) remainingMissing.push(m);
  }

  // Simple contradiction / change awareness detection
  const originalText = (currentBrief.originalMessage || '').toLowerCase();
  if (/(only|just|simple|basic|no login)/i.test(originalText) && /(admin panel|multi-user|real-?time|live tracking|mobile app|payment gateway|roles)/i.test(lowerReply)) {
    changeAlerts.push({
      issue: 'Potential scope expansion detected',
      detail: 'The original message sounded minimal/simple, while the reply introduces heavier features (e.g., admin panel, live tracking, payments, or multi-user access). Re-confirm timeline and cost before starting.'
    });
  }
  if (/(no|don't need|skip|not needed|without)/i.test(lowerReply)) {
    const exclSentence = replySentences.find((s) => /(no|don't need|skip|not needed|without)/i.test(s));
    if (exclSentence) {
      changeAlerts.push({
        issue: 'Exclusion / boundary stated in reply',
        detail: `"${exclSentence}" — consider adding this to Agreed Exclusions so both sides share the boundary.`
      });
    }
  }

  return {
    mode: 'fallback',
    summary:
      resolvedUpdates.length > 0
        ? `Matched ${resolvedUpdates.length} update(s) from the client's reply. ${remainingMissing.length} item(s) still remain pending.`
        : 'Saved the client reply note, though no specific pending topics were automatically matched. Review and add confirmed points manually.',
    resolvedUpdates,
    changeAlerts,
    addedRequirements,
    remainingMissing,
    updatedQuestions
  };
}