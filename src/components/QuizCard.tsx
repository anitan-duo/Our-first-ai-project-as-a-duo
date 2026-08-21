'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Check, X, Sparkles, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { QuizQuestion } from '@/lib/extended-types';
import { hapticTap, hapticSuccess, hapticError } from '@/lib/haptics';

interface QuizCardProps {
  questions: QuizQuestion[];
  onComplete?: (score: number, total: number) => void;
}

export function QuizCard({ questions, onComplete }: QuizCardProps) {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const q = questions[idx];

  const handlePick = (i: number) => {
    if (picked !== null) return;
    hapticTap();
    setPicked(i);
    if (i === q.correctIndex) {
      hapticSuccess();
      setScore((s) => s + 1);
    } else {
      hapticError();
    }
    window.setTimeout(() => {
      if (idx + 1 < questions.length) {
        setIdx((c) => c + 1);
        setPicked(null);
      } else {
        const finalScore = score + (i === q.correctIndex ? 1 : 0);
        setDone(true);
        onComplete?.(finalScore, questions.length);
      }
    }, 1100);
  };

  const handleRestart = () => {
    setIdx(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  };

  if (done) {
    return (
      <div className="rounded-2xl border border-slate-800/60 bg-slate-900/70 p-6 text-center">
        <Sparkles className="w-10 h-10 mx-auto text-purple-400 mb-3" />
        <h3 className="text-lg font-bold text-white">Quiz complete</h3>
        <p className="text-sm text-slate-400 mt-1">
          You scored {score} / {questions.length} — +{score * 10} reward points
        </p>
        <button
          onClick={handleRestart}
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 text-white text-sm font-semibold"
        >
          Try again <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-800/60 bg-slate-900/70 p-5">
      <div className="flex items-center gap-2 mb-3">
        <Brain className="w-4 h-4 text-cyan-400" />
        <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">Daily Quiz</p>
        <span className="ml-auto text-xs text-slate-400">
          {idx + 1} / {questions.length}
        </span>
      </div>
      <h3 className="text-base font-semibold text-white leading-tight mb-4">{q.question}</h3>
      <div className="space-y-2">
        {q.options.map((opt, i) => {
          const correct = i === q.correctIndex;
          const isPicked = picked === i;
          return (
            <button
              key={opt}
              onClick={() => handlePick(i)}
              disabled={picked !== null}
              className={cn(
                'flex items-center justify-between w-full px-3 py-2.5 rounded-xl border text-sm transition-all',
                picked === null
                  ? 'border-slate-800 bg-slate-950/60 text-white hover:border-cyan-500/40'
                  : correct
                    ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200'
                    : isPicked
                      ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                      : 'border-slate-800 bg-slate-950/60 text-slate-400'
              )}
            >
              <span className="flex items-center gap-2">
                {picked !== null && correct ? (
                  <Check className="w-4 h-4" />
                ) : picked === i ? (
                  <X className="w-4 h-4" />
                ) : (
                  <span className="w-4 h-4 rounded-full border border-slate-600" />
                )}
                {opt}
              </span>
            </button>
          );
        })}
      </div>
      <AnimatePresence>
        {picked !== null && (
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 text-xs text-slate-400"
          >
            {q.explanation}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
