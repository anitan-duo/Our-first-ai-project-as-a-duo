'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, SkipForward, SkipBack, X, Settings, Volume2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { AudioState } from '@/lib/types';
import { hapticTap } from '@/lib/haptics';
import { useState } from 'react';

interface AudioPlayerProps {
  audioState: AudioState;
  articleTitle: string | null;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
  onSkipForward: () => void;
  onSkipBackward: () => void;
  onSeek: (position: number) => void;
  onSpeedChange: (speed: 0.75 | 1 | 1.25 | 1.5) => void;
  onVoiceChange: (voiceURI: string) => void;
}

const SPEED_OPTIONS: Array<{ value: 0.75 | 1 | 1.25 | 1.5; label: string }> = [
  { value: 0.75, label: '0.75x' },
  { value: 1, label: '1x' },
  { value: 1.25, label: '1.25x' },
  { value: 1.5, label: '1.5x' },
];

export function AudioPlayer({
  audioState,
  articleTitle,
  onPlay,
  onPause,
  onStop,
  onSkipForward,
  onSkipBackward,
  onSeek,
  onSpeedChange,
  onVoiceChange,
}: AudioPlayerProps) {
  const [showSettings, setShowSettings] = useState(false);

  const progressPercent = audioState.duration > 0
    ? (audioState.currentPosition / audioState.duration) * 100
    : 0;

  const formatTime = (chars: number): string => {
    const seconds = Math.floor(chars / 15);
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    const position = Math.floor(percent * audioState.duration);
    hapticTap();
    onSeek(position);
  };

  if (!audioState.currentArticleId) return null;

  return (
    <motion.div
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 100, opacity: 0 }}
      className={cn(
        'fixed bottom-0 left-0 right-0 z-50',
        'bg-slate-900/98 backdrop-blur-xl',
        'border-t border-slate-800/60',
        'shadow-2xl shadow-black/50'
      )}
    >
      <div className="max-w-lg mx-auto px-4 py-3 space-y-3">
        {/* Article Title */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-xs text-purple-400 font-medium mb-1">Now Playing</p>
            <h3 className="text-sm font-semibold text-white truncate">
              {articleTitle || 'Unknown Article'}
            </h3>
          </div>
          <button
            onClick={() => {
              hapticTap();
              onStop();
            }}
            className="p-2 rounded-full bg-slate-800/50 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div
            onClick={handleSeek}
            className="relative h-1.5 bg-slate-800 rounded-full cursor-pointer overflow-hidden"
          >
            <motion.div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>{formatTime(audioState.currentPosition)}</span>
            <span>{formatTime(audioState.duration)}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between">
          {/* Skip Back */}
          <button
            onClick={() => {
              hapticTap();
              onSkipBackward();
            }}
            className="p-2 rounded-full text-slate-400 hover:text-white transition-colors"
          >
            <SkipBack className="w-5 h-5" />
          </button>

          {/* Play/Pause */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              hapticTap();
              if (audioState.isPlaying) onPause(); else onPlay();
            }}
            className={cn(
              'w-14 h-14 rounded-full flex items-center justify-center',
              'bg-gradient-to-r from-purple-500 to-indigo-500',
              'shadow-lg shadow-purple-500/25',
              'text-white'
            )}
          >
            {audioState.isPlaying ? (
              <Pause className="w-6 h-6" />
            ) : (
              <Play className="w-6 h-6 ml-0.5" />
            )}
          </motion.button>

          {/* Skip Forward */}
          <button
            onClick={() => {
              hapticTap();
              onSkipForward();
            }}
            className="p-2 rounded-full text-slate-400 hover:text-white transition-colors"
          >
            <SkipForward className="w-5 h-5" />
          </button>

          {/* Speed Control */}
          <div className="flex items-center gap-2">
            {SPEED_OPTIONS.map((option) => (
              <button
                key={option.value}
                onClick={() => {
                  hapticTap();
                  onSpeedChange(option.value);
                }}
                className={cn(
                  'px-2 py-1 rounded text-xs font-medium transition-all',
                  audioState.speed === option.value
                    ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                    : 'text-slate-500 hover:text-slate-300'
                )}
              >
                {option.label}
              </button>
            ))}
          </div>

          {/* Settings */}
          <button
            onClick={() => {
              hapticTap();
              setShowSettings(!showSettings);
            }}
            className={cn(
              'p-2 rounded-full transition-colors',
              showSettings ? 'bg-purple-500/20 text-purple-400' : 'text-slate-400 hover:text-white'
            )}
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>

        {/* Voice Selection */}
        <AnimatePresence>
          {showSettings && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="pt-3 border-t border-slate-800/60">
                <div className="flex items-center gap-2 mb-2">
                  <Volume2 className="w-4 h-4 text-slate-400" />
                  <span className="text-xs font-medium text-slate-300">Voice</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {audioState.voices.slice(0, 6).map((voice) => (
                    <button
                      key={voice.voiceURI}
                      onClick={() => {
                        hapticTap();
                        onVoiceChange(voice.voiceURI);
                      }}
                      className={cn(
                        'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                        audioState.selectedVoice === voice.voiceURI
                          ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                          : 'bg-slate-800/50 text-slate-400 border border-slate-700/50 hover:text-white'
                      )}
                    >
                      {voice.name.split(' ').slice(0, 2).join(' ')}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
