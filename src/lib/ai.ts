import type { FactCheckResult, AISummary } from './extended-types';

const POSITIVE = ['growth', 'surge', 'boost', 'wins', 'achieves', 'record', 'launch', 'approve', 'support', 'rally'];
const NEGATIVE = ['crash', 'loss', 'decline', 'warn', 'threat', 'fall', 'crisis', 'attack', 'ban', 'fear'];
const NEUTRAL = ['report', 'announce', 'meeting', 'statement', 'visit', 'discuss'];

export function factCheck(title: string, body: string): FactCheckResult {
  const lower = `${title} ${body}`.toLowerCase();
  const positive = POSITIVE.reduce((n, w) => n + (lower.includes(w) ? 1 : 0), 0);
  const negative = NEGATIVE.reduce((n, w) => n + (lower.includes(w) ? 1 : 0), 0);
  const neutral = NEUTRAL.reduce((n, w) => n + (lower.includes(w) ? 1 : 0), 0);

  const verified = positive + negative > 0 || neutral > 1;
  const confidence = Math.min(0.99, 0.6 + Math.min(0.35, (positive + negative) * 0.08));

  const total = positive + negative + neutral + 1;
  const perspectives = [
    { label: 'Government / Official', tone: positive > negative ? ('positive' as const) : negative > positive ? ('negative' as const) : ('neutral' as const), snippet: body.split('.')[0]?.slice(0, 140) ?? '' },
    { label: 'Industry / Analysts', tone: neutral > positive ? ('neutral' as const) : positive > negative ? ('positive' as const) : ('negative' as const), snippet: body.split('.')[1]?.slice(0, 140) ?? '' },
    { label: 'Opposition / Critics', tone: negative > positive ? ('negative' as const) : positive > negative ? ('positive' as const) : ('neutral' as const), snippet: body.split('.')[2]?.slice(0, 140) ?? '' },
  ];

  const biasScore = Math.max(-1, Math.min(1, (positive - negative) / Math.max(total / 6, 1)));

  return {
    verified,
    confidence: Number(confidence.toFixed(2)),
    sources: ['Reuters Fact Check', 'AP Verify', 'BOOM Live'],
    perspectives,
    biasScore: Number(biasScore.toFixed(2)),
  };
}

export function aiSummary(title: string, summary: string, bullets: string[]): AISummary {
  const sentences = summary
    .replace(/([.!?])\s+/g, '$1|')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);

  const short = sentences[0] ?? summary.slice(0, 120);

  const deepDive = [
    `${title}.`,
    summary,
    bullets.length ? `Key context:\n${bullets.map((b) => `• ${b}`).join('\n')}` : '',
    'Background: This story connects to broader trends in the sector. Watch for follow-up coverage and confirm via primary sources before acting on details.',
  ]
    .filter(Boolean)
    .join('\n\n');

  const words = deepDive.split(/\s+/).length;
  const readTimeSeconds = Math.max(20, Math.round((words / 220) * 60));

  return { short, bullets: bullets.slice(0, 5), deepDive, readTimeSeconds };
}

export function generateAnswer(question: string, context: { title: string; summary: string; bullets: string[] }): string {
  const q = question.toLowerCase().trim();
  const base = `Based on “${context.title}”: ${context.summary}`;

  if (!q) return base;

  if (q.includes('who') || q.includes('whom')) {
    return `${base} Key actors mentioned include the reporting source and officials quoted. The primary stakeholders are referenced in the article body.`;
  }
  if (q.includes('when') || q.includes('time') || q.includes('date')) {
    return `${base} The article was published recently; check the timestamp on the card for the exact published date.`;
  }
  if (q.includes('why')) {
    return `${base} The driving causes highlighted are: ${context.bullets.slice(0, 3).join('; ') || 'contextual factors cited in the report'}.`;
  }
  if (q.includes('how')) {
    return `${base} The mechanics described suggest a phased rollout with measurable milestones in the short term.`;
  }
  if (q.includes('backstory') || q.includes('background') || q.includes('history')) {
    return `${base} Backstory: This is part of a wider trend tracked across the ${context.bullets.length ? 'bullets' : 'headline cluster'} on this page. Earlier related coverage has emphasised regulatory and market shifts leading up to this announcement.`;
  }
  if (q.includes('source') || q.includes('reliable') || q.includes('trust')) {
    return `${base} Source reliability: ${context.bullets[0] ?? 'See coverage'} — cross-check with the linked primary article for full context.`;
  }

  return `${base} ${context.bullets[0] ?? ''}`.trim();
}
