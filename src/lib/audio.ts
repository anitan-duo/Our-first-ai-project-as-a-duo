// Audio narration engine using Web Speech API

import type { AudioState } from './types';

type AudioEventType = 'start' | 'end' | 'boundary' | 'error' | 'pause' | 'resume';



class AudioNarrationEngine {
  private synthesis: SpeechSynthesis | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private eventHandlers: Map<AudioEventType, Set<(...args: unknown[])=>void>> = new Map();
  private state: AudioState = {
    isPlaying: false,
    currentArticleId: null,
    currentPosition: 0,
    duration: 0,
    speed: 1,
    voices: [],
    selectedVoice: null,
  };
  private textChunks: string[] = [];
  private currentChunkIndex: number = 0;
  private listeners: Set<(state: AudioState) => void> = new Set();

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synthesis = window.speechSynthesis;
      this.loadVoices();
    }
  }

  private loadVoices(): void {
    if (!this.synthesis) return;

    const loadVoiceList = () => {
      const voices = this.synthesis!.getVoices();
      this.state.voices = voices;
      const englishVoice = voices.find(v => v.lang.startsWith('en-') && v.localService) || voices[0];
      if (englishVoice) {
        this.state.selectedVoice = englishVoice.voiceURI;
      }
      this.notifyListeners();
    };

    loadVoiceList();
    this.synthesis.addEventListener('voiceschanged', loadVoiceList);
  }

  subscribe(listener: (state: AudioState) => void): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => this.listeners.delete(listener);
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => listener({ ...this.state }));
  }

  private splitIntoSentences(text: string): string[] {
    return text
      .replace(/([.!?])\s+/g, '$1\n')
      .split('\n')
      .map(s => s.trim())
      .filter(s => s.length > 0);
  }

  play(articleId: string, text: string, speed: 0.75 | 1 | 1.25 | 1.5 = 1): void {
    if (!this.synthesis) {
      console.warn('Speech synthesis not available');
      return;
    }

    this.stop();
    this.textChunks = this.splitIntoSentences(text);
    this.currentChunkIndex = 0;
    this.state.currentArticleId = articleId;
    this.state.speed = speed;
    this.state.duration = text.length;
    this.state.currentPosition = 0;
    this.playNextChunk();
  }

  private playNextChunk(): void {
    if (!this.synthesis || this.currentChunkIndex >= this.textChunks.length) {
      this.state.isPlaying = false;
      this.state.currentArticleId = null;
      this.notifyListeners();
      this.emit('end');
      return;
    }

    const chunk = this.textChunks[this.currentChunkIndex];
    const utterance = new SpeechSynthesisUtterance(chunk);

    const voice = this.state.voices.find(v => v.voiceURI === this.state.selectedVoice);
    if (voice) {
      utterance.voice = voice;
    }

    utterance.rate = this.state.speed;
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onstart = () => {
      this.state.isPlaying = true;
      this.notifyListeners();
      this.emit('start');
    };

    utterance.onend = () => {
      this.currentChunkIndex++;
      this.state.currentPosition += chunk.length;
      this.notifyListeners();

      if (this.currentChunkIndex < this.textChunks.length) {
        this.playNextChunk();
      } else {
        this.state.isPlaying = false;
        this.state.currentArticleId = null;
        this.notifyListeners();
        this.emit('end');
      }
    };

    utterance.onboundary = (event) => {
      if (event.name === 'sentence') {
        this.emit('boundary', this.state.currentPosition + event.charIndex);
      }
    };

    utterance.onerror = (event) => {
      if (event.error === 'canceled' || event.error === 'interrupted') return;
      console.error('Speech synthesis error:', event.error);
      this.emit('error', new Error(event.error));
    };

    this.currentUtterance = utterance;
    this.synthesis.speak(utterance);
  }

  pause(): void {
    if (!this.synthesis || !this.state.isPlaying) return;
    this.synthesis.pause();
    this.state.isPlaying = false;
    this.notifyListeners();
    this.emit('pause');
  }

  resume(): void {
    if (!this.synthesis) return;
    this.synthesis.resume();
    this.state.isPlaying = true;
    this.notifyListeners();
    this.emit('resume');
  }

  stop(): void {
    if (!this.synthesis) return;
    this.synthesis.cancel();
    this.currentUtterance = null;
    this.state.isPlaying = false;
    this.state.currentPosition = 0;
    this.notifyListeners();
  }

  setSpeed(speed: 0.75 | 1 | 1.25 | 1.5): void {
    this.state.speed = speed;
    if (this.state.isPlaying && this.currentUtterance) {
      const currentPosition = this.state.currentPosition;
      const articleId = this.state.currentArticleId;
      this.stop();
      if (articleId) {
        // Restart from approximate position
        const allText = this.textChunks.join(' ');
        const remainingText = allText.slice(currentPosition);
        this.play(articleId, remainingText, speed);
      }
    }
    this.notifyListeners();
  }

  setVoice(voiceURI: string): void {
    this.state.selectedVoice = voiceURI;
    this.notifyListeners();
  }

  skipForward(seconds: number = 10): void {
    if (!this.state.currentArticleId) return;
    // Skip approximately 'seconds' worth of characters at normal speed
    const charsToSkip = seconds * 15 * this.state.speed;
    this.state.currentPosition = Math.min(
      this.state.currentPosition + charsToSkip,
      this.state.duration - 1
    );

    // Restart from new position
    const articleId = this.state.currentArticleId;
    const allText = this.textChunks.join(' ');
    const remainingText = allText.slice(this.state.currentPosition);
    this.stop();
    this.play(articleId!, remainingText, this.state.speed);
  }

  skipBackward(seconds: number = 10): void {
    if (!this.state.currentArticleId) return;
    const charsToSkip = seconds * 15 * this.state.speed;
    this.state.currentPosition = Math.max(this.state.currentPosition - charsToSkip, 0);

    const articleId = this.state.currentArticleId;
    const allText = this.textChunks.join(' ');
    const remainingText = allText.slice(this.state.currentPosition);
    this.stop();
    this.play(articleId!, remainingText, this.state.speed);
  }

  seekTo(position: number): void {
    if (!this.state.currentArticleId) return;
    this.state.currentPosition = Math.max(0, Math.min(position, this.state.duration - 1));

    const articleId = this.state.currentArticleId;
    const allText = this.textChunks.join(' ');
    const remainingText = allText.slice(this.state.currentPosition);
    this.stop();
    this.play(articleId!, remainingText, this.state.speed);
  }

  getState(): AudioState {
    return { ...this.state };
  }

  on(event: AudioEventType, handler: (...args: unknown[])=>void): () => void {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, new Set());
    }
    this.eventHandlers.get(event)!.add(handler);
    return () => this.eventHandlers.get(event)?.delete(handler);
  }

  private emit(event: AudioEventType, ...args: unknown[]): void {
    this.eventHandlers.get(event)?.forEach(handler => handler(...args));
  }

  isAvailable(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }
}

export const audioEngine = new AudioNarrationEngine();
