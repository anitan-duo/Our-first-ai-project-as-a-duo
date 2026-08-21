'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Send, Sparkles, X, MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAIAssistant } from '@/hooks/useAIAssistant';
import { hapticTap } from '@/lib/haptics';

interface AIAssistantProps {
  articleId: string;
  title: string;
  summary: string;
  bullets: string[];
}

const SUGGESTIONS = ['Give me the backstory', 'Who are the key people?', 'What happens next?', 'Why does this matter?'];

export function AIAssistant({ articleId, title, summary, bullets }: AIAssistantProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { messages, send, sendQuick, clear, isThinking } = useAIAssistant(articleId, { title, summary, bullets });

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [open]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isThinking, open]);

  const handleSend = () => {
    if (!draft.trim()) return;
    send(draft);
    setDraft('');
  };

  return (
    <>
      <button
        onClick={() => {
          hapticTap();
          setOpen(true);
        }}
        className="fixed bottom-24 right-4 z-40 w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-xl shadow-purple-500/30 flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
        aria-label="Open AI News Assistant"
      >
        <Bot className="w-5 h-5" />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 z-50 max-h-[80vh] bg-slate-900/98 backdrop-blur-xl border-t border-slate-800/60 rounded-t-3xl flex flex-col"
            >
              <div className="flex items-center justify-between p-4 border-b border-slate-800/60">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-purple-500/20">
                    <Bot className="w-4 h-4 text-purple-300" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-white">AI News Assistant</h3>
                    <p className="text-[10px] text-slate-400">Reading “{title.slice(0, 40)}{title.length > 40 ? '…' : ''}”</p>
                  </div>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className="p-2 rounded-full bg-slate-800 text-slate-300"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={cn(
                      'max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-relaxed whitespace-pre-line',
                      m.role === 'user'
                        ? 'ml-auto bg-gradient-to-r from-purple-500 to-indigo-500 text-white'
                        : 'mr-auto bg-slate-800 text-slate-200 border border-slate-700/60'
                    )}
                  >
                    {m.content}
                  </div>
                ))}
                {isThinking && (
                  <div className="mr-auto bg-slate-800 text-slate-200 border border-slate-700/60 rounded-2xl px-3 py-2 text-sm flex items-center gap-1.5">
                    <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity }} className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                    <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: 0.15 }} className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                    <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: 0.3 }} className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                  </div>
                )}
              </div>

              <div className="px-4 pb-2 flex gap-2 overflow-x-auto scrollbar-hide">
                {SUGGESTIONS.map((s, i) => (
                  <button
                    key={s}
                    onClick={() => {
                      hapticTap();
                      sendQuick(i);
                    }}
                    className="flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-800 border border-slate-700/60 text-xs text-slate-200 hover:border-purple-500/40"
                  >
                    <Sparkles className="w-3 h-3 text-purple-300" />
                    {s}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="p-4 border-t border-slate-800/60 flex items-center gap-2"
              >
                <button
                  type="button"
                  onClick={() => {
                    hapticTap();
                    clear();
                  }}
                  className="p-2 rounded-full bg-slate-800 text-slate-400"
                  aria-label="Reset conversation"
                >
                  <MessageCircle className="w-4 h-4" />
                </button>
                <input
                  ref={inputRef}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Ask anything about this story..."
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500/60"
                />
                <button
                  type="submit"
                  disabled={!draft.trim()}
                  className="p-2 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 text-white disabled:opacity-40"
                  aria-label="Send"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
