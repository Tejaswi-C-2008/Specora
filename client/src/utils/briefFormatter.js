export function buildMarkdownBrief(brief, originalMessage) {
  if (!brief) return '';

  const lines = [];
  lines.push(`# Project Brief — ${brief.projectType || 'Draft Project'}`);
  lines.push(`_Generated with Specora • First draft (verify pending items with client before starting work)_`);
  lines.push('');

  if (brief.projectSummary) {
    lines.push(`## 1. Summary`);
    lines.push(brief.projectSummary);
    lines.push('');
  }

  lines.push(`## 2. Confirmed / Stated Requirements`);
  if ((brief.clearRequirements || []).length > 0) {
    brief.clearRequirements.forEach((req, idx) => {
      lines.push(`${idx + 1}. **${req.item}**`);
      if (req.sourceQuote) {
        lines.push(`   - Source: "${req.sourceQuote}"`);
      }
    });
  } else {
    lines.push(`- _None clearly confirmed yet._`);
  }
  lines.push('');

  lines.push(`## 3. Ambiguous Phrases to Clarify`);
  if ((brief.ambiguousStatements || []).length > 0) {
    brief.ambiguousStatements.forEach((amb) => {
      lines.push(`- **${amb.phrase}** — ${amb.whyUnclear}`);
      if (amb.sourceQuote) {
        lines.push(`  - From message: "${amb.sourceQuote}"`);
      }
    });
  } else {
    lines.push(`- _No major ambiguous phrases flagged._`);
  }
  lines.push('');

  lines.push(`## 4. Pending Decisions (Missing Information)`);
  if ((brief.missingDetails || []).length > 0) {
    brief.missingDetails.forEach((m) => {
      lines.push(`- **[${m.impact} Impact] ${m.topic}** — ${m.note || 'Pending client confirmation.'}`);
    });
  } else {
    lines.push(`- _All major open topics resolved._`);
  }
  lines.push('');

  lines.push(`## 5. Expected Deliverables Checklist`);
  if ((brief.deliverablesChecklist || []).length > 0) {
    brief.deliverablesChecklist.forEach((d) => {
      const box = d.checked ? 'x' : ' ';
      lines.push(`- [${box}] **${d.task}**`);
      if (d.doneWhen) lines.push(`  - _Done when:_ ${d.doneWhen}`);
    });
  } else {
    lines.push(`- _No deliverables added yet._`);
  }
  lines.push('');

  lines.push(`## 6. Questions to Send to Client`);
  const openQuestions = (brief.clientQuestions || []).filter((q) => !q.answered);
  const answeredQuestions = (brief.clientQuestions || []).filter((q) => q.answered);
  if (openQuestions.length > 0) {
    openQuestions.forEach((q, idx) => {
      lines.push(`${idx + 1}. **[${q.importance}]** ${q.question}`);
    });
  } else {
    lines.push(`- _No open questions remaining._`);
  }
  if (answeredQuestions.length > 0) {
    lines.push('');
    lines.push(`### Answered Questions`);
    answeredQuestions.forEach((q) => {
      lines.push(`- ~~${q.question}~~`);
      lines.push(`  - **Client reply:** ${q.answer}`);
    });
  }
  lines.push('');

  lines.push(`## 7. Agreed Exclusions (Out of Scope for v1)`);
  if ((brief.agreedExclusions || []).length > 0) {
    brief.agreedExclusions.forEach((ex) => lines.push(`- ${ex}`));
  } else {
    lines.push(`- _None recorded yet._`);
  }
  lines.push('');

  if (originalMessage) {
    lines.push(`---`);
    lines.push(`## Original Client Message (Reference)`);
    lines.push(`> ${originalMessage.replace(/\n/g, '\n> ')}`);
    lines.push('');
  }

  return lines.join('\n');
}

export function buildClientQuestionsMessage(questions) {
  const selected = (questions || []).filter((q) => q.selected && !q.answered);
  if (selected.length === 0) return '';

  const lines = [
    'Hi! Thanks for sharing your project idea. Before I start building, could you quickly confirm these points so we stay on the same page?',
    ''
  ];

  selected.forEach((q, idx) => {
    const tag = q.importance === 'High' ? ' (Important)' : '';
    lines.push(`${idx + 1}. ${q.question}${tag}`);
  });

  lines.push('');
  lines.push('Once these are confirmed, I will share the final timeline and project plan. Thanks!');
  return lines.join('\n');
}

export function downloadTextFile(filename, content, mimeType = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}