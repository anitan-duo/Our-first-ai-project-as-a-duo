import type { ChatMessage } from './extended-types';

export interface ChatContext {
  articleId: string;
  title: string;
  summary: string;
  bullets: string[];
}

const STARTERS = [
  'Give me the backstory',
  'Who are the key people?',
  'What happens next?',
  'Why does this matter?',
];

function pick<T>(arr: T[], idx: number): T {
  return arr[idx % arr.length];
}

export function buildStarterMessages(ctx: ChatContext): ChatMessage[] {
  const base: ChatMessage = {
    id: `sys-${ctx.articleId}`,
    role: 'assistant',
    content: `I’m reading along with you on “${ctx.title}”. Ask me anything — context, sources, or what to watch next.`,
    articleId: ctx.articleId,
    createdAt: new Date().toISOString(),
  };
  return [base];
}

export function quickPrompt(suggestionIndex: number, ctx: ChatContext): { prompt: string; reply: string } {
  const prompt = pick(STARTERS, suggestionIndex);
  const reply = synthesiseReply(prompt, ctx);
  return { prompt, reply };
}

export function synthesiseReply(question: string, ctx: ChatContext): string {
  const q = question.toLowerCase();
  const bullets = ctx.bullets.length ? `\n• ${ctx.bullets.join('\n• ')}` : '';
  if (q.includes('backstory')) {
    return `Backstory: This story sits inside a broader trend tracked across the platform. Earlier coverage has emphasised regulatory and market signals leading up to this development. Want me to dig into a specific angle?`;
  }
  if (q.includes('who')) {
    return `Key actors referenced in the article:\n• Reporting source (${'see article'})\n• Officials quoted in the body\n• Industry voices cited as analysts${bullets}`;
  }
  if (q.includes('next')) {
    return `What to watch next:\n1. Follow-up statements from primary stakeholders.\n2. Any regulatory or policy response in 48 hours.\n3. Market reaction, if listed companies are involved.\n4. Related coverage from your local edition.`;
  }
  if (q.includes('why')) {
    return `Why it matters: ${ctx.summary} The implications ripple into policy, markets, and daily life — and that’s before any second-order effects kick in.`;
  }
  return `${ctx.summary}${bullets}`;
}
