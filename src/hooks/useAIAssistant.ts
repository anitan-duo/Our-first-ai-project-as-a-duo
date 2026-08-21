'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChatMessage } from '@/lib/extended-types';
import type { ChatContext } from '@/lib/chat';
import { buildStarterMessages, synthesiseReply, quickPrompt } from '@/lib/chat';

const STORAGE_KEY = 'pulsofeed_chat_history_v1';

function isClient(): boolean {
  return typeof window !== 'undefined';
}

export function useAIAssistant(articleId: string, ctx: { title: string; summary: string; bullets: string[] }) {
  const fullCtx = useMemo((): ChatContext => ({ articleId, ...ctx }), [articleId, ctx]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const sessionRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isClient()) return;
    if (sessionRef.current === articleId) return;
    sessionRef.current = articleId;
    try {
      const raw = localStorage.getItem(`${STORAGE_KEY}:${articleId}`);
      const stored = raw ? (JSON.parse(raw) as ChatMessage[]) : buildStarterMessages(fullCtx);
      setMessages(stored);
    } catch {
      setMessages(buildStarterMessages(fullCtx));
    }
  }, [articleId, fullCtx]);

  const persist = useCallback(
    (next: ChatMessage[]) => {
      if (!isClient()) return;
      try {
        localStorage.setItem(`${STORAGE_KEY}:${articleId}`, JSON.stringify(next));
      } catch {
        // ignore quota
      }
    },
    [articleId]
  );

  const send = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const userMessage: ChatMessage = {
        id: `u-${Date.now()}-${Math.random().toString(36).slice(2,6)}`,
        role: 'user',
        content: trimmed,
        articleId,
        createdAt: new Date().toISOString(),
      };
      setMessages(prev => {
        const next: ChatMessage[] = [...prev, userMessage];
        persist(next);
        return next;
      });
      setIsThinking(true);

      setTimeout(() => {
        const reply: ChatMessage = {
          id: `a-${Date.now()}-${Math.random().toString(36).slice(2,6)}`,
          role: 'assistant',
          content: synthesiseReply(trimmed, fullCtx),
          articleId,
          createdAt: new Date().toISOString(),
        };
        setMessages(prev => {
          const finalMessages = [...prev, reply];
          persist(finalMessages);
          return finalMessages;
        });
        setIsThinking(false);
      }, 420);
    },
    [persist, fullCtx, articleId]
  );

  const sendQuick = useCallback(
    (suggestionIndex: number) => {
      const { prompt, reply } = quickPrompt(suggestionIndex, fullCtx);
      const userMessage: ChatMessage = {
        id: `u-${Date.now()}-${Math.random().toString(36).slice(2,6)}`,
        role: 'user',
        content: prompt,
        articleId,
        createdAt: new Date().toISOString(),
      };
      const assistantMessage: ChatMessage = {
        id: `a-${Date.now() + 1}-${Math.random().toString(36).slice(2,6)}`,
        role: 'assistant',
        content: reply,
        articleId,
        createdAt: new Date(Date.now() + 1).toISOString(),
      };
      setMessages(prev => {
        const next = [...prev, userMessage, assistantMessage];
        persist(next);
        return next;
      });
    },
    [fullCtx, articleId, persist]
  );

  const clear = useCallback(() => {
    const base = buildStarterMessages(fullCtx);
    setMessages(base);
    persist(base);
  }, [fullCtx, persist]);

  return { messages, send, sendQuick, clear, isThinking };
}