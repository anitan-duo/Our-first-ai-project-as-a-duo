'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Heart, MessageCircle, Share2, Volume2, VolumeX, Music, Eye, Send, Pause, Play, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ShortVideo } from '@/lib/extended-types';
import type { Article } from '@/lib/types';
import { getArticleImageUrl } from '@/lib/images';
import { hapticTap, hapticSuccess } from '@/lib/haptics';
import confetti from 'canvas-confetti';

interface Props { videos?: ShortVideo[]; articles?: Article[]; onOpenArticle?: (id: string) => void; }

function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
}
function formatTimeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

interface NormalizedShort {
  id: string;
  title: string;
  caption: string;
  category: string;
  source: string;
  link: string;
  publishedAt: string;
  hashtags: string[];
  likes: number;
  shares: number;
  views: number;
  music: string;
  image: string;
  readTime: string;
  gradient: string;
  duration: number;
}

function normalize(videos: ShortVideo[] | undefined, articles: Article[] | undefined): NormalizedShort[] {
  if (articles && articles.length) {
    return articles.slice(0, 8).map((a) => ({
      id: a.id, title: a.title, caption: a.summary, category: a.category, source: a.source, link: a.link, publishedAt: a.publishedAt,
      hashtags: [`#${a.category}`, `#${a.location?.city ?? 'India'}`],
      likes: a.likes, shares: Math.floor(a.likes / 3), views: a.likes * 12, music: 'Pulse Original',
      image: getArticleImageUrl(a), readTime: `${a.readTime} min`, gradient: '', duration: a.readTime * 12,
    }));
  }
  return (videos ?? []).map((v) => ({
    id: v.id, title: v.title, caption: v.caption, category: v.category, source: v.source, link: v.link, publishedAt: v.publishedAt,
    hashtags: v.hashtags, likes: v.likes, shares: v.shares, views: v.views, music: v.music,
    image: `https://picsum.photos/seed/${v.id}/800/1400`, readTime: `${v.durationSeconds}s`, gradient: v.posterGradient, duration: v.durationSeconds,
  }));
}

function ShortItem({ s, isActive, onLike, liked, likeDelta, onOpen }: { s: NormalizedShort; isActive: boolean; onLike: (id: string) => void; liked: boolean; likeDelta: number; onOpen?: (id: string) => void; }) {
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastTap = useRef<{ t: number; x: number; y: number } | null>(null);

  const handleTap = useCallback((e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    const now = Date.now();
    let x = 0, y = 0, rect: DOMRect;
    if ('touches' in e) { rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect(); x = e.touches[0].clientX - rect.left; y = e.touches[0].clientY - rect.top; }
    else { rect = e.currentTarget.getBoundingClientRect(); x = e.clientX - rect.left; y = e.clientY - rect.top; }
    const last = lastTap.current;
    if (last && now - last.t < 320 && Math.abs(last.x - x) < 28 && Math.abs(last.y - y) < 28) {
      hapticSuccess(); confetti({ particleCount: 28, spread: 55, origin: { x: x / rect.width, y: y / rect.height }, colors: ['#ec4899', '#a855f7', '#6366f1'] }); onLike(s.id); lastTap.current = null;
    } else lastTap.current = { t: now, x, y };
  }, [onLike, s.id]);

  useEffect(() => { const v = videoRef.current; if (!v) return; v.muted = muted; }, [muted]);
  useEffect(() => {
    const v = videoRef.current; if (!v) return;
    if (isActive && !paused) v.play().catch(() => {}); else v.pause();
  }, [isActive, paused]);
  useEffect(() => {
    if (!isActive || paused) return;
    const id = setInterval(() => setProgress((p) => (p >= 100 ? 0 : p + 0.4)), 80);
    return () => clearInterval(id);
  }, [isActive, paused]);
  useEffect(() => { if (!isActive) setPaused(false); }, [isActive]);

  const progressW = `${progress}%`;

  return (
    <div onClick={handleTap} onTouchEnd={handleTap} onDoubleClick={() => onLike(s.id)} className="relative w-full h-full overflow-hidden bg-black snap-center snap-always">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={s.image} alt={s.title} className="absolute inset-0 w-full h-full object-cover" loading={isActive ? 'eager' : 'lazy'} onError={(e) => { (e.currentTarget as HTMLImageElement).src = `https://picsum.photos/seed/fallback-${s.category}/800/1400`; }} />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/10" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.12),transparent_60%)]" />
      {s.gradient === '' ? null : <div className={cn('absolute inset-0 opacity-20 bg-gradient-to-br', s.gradient)} />}

      <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover hidden" playsInline muted={muted} loop preload="metadata" src={s.link.startsWith('http') && s.link.includes('.mp4') ? s.link : undefined} />

      <button onClick={(e) => { e.stopPropagation(); const v = videoRef.current; if (v && v.src) { if (v.paused) { v.play().catch(() => {}); setPaused(false); } else { v.pause(); setPaused(true); } } else setPaused((p) => !p); }} className="absolute inset-0 flex items-center justify-center">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: paused ? 1 : 0 }} className="w-16 h-16 rounded-full bg-black/50 backdrop-blur border border-white/20 flex items-center justify-center">
          {paused ? <Play className="w-7 h-7 text-white ml-1" /> : <Pause className="w-7 h-7 text-white" />}
        </motion.div>
      </button>

      <div className="absolute top-0 left-0 right-0 h-0.5 bg-white/15"><div className="h-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400 transition-all duration-75" style={{ width: isActive && !paused ? progressW : '0%' }} /></div>

      <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
        <span className="px-2.5 py-1 rounded-full bg-black/40 backdrop-blur border border-white/10 text-white text-[11px] font-bold">{s.category}</span>
        <span className="px-2 py-1 rounded-full bg-white/15 backdrop-blur text-white text-xs font-bold">{s.readTime}</span>
      </div>

      <div className="absolute inset-x-0 bottom-0 p-4 pb-7 bg-gradient-to-t from-black/90 via-black/40 to-transparent">
        <div className="flex items-end gap-3">
          <div className="flex-1 min-w-0 space-y-2">
            <h3 className="text-[16px] font-black text-white leading-tight line-clamp-2 drop-shadow">{s.title}</h3>
            <p className="text-sm text-slate-200 line-clamp-2 leading-snug">{s.caption}</p>
            <div className="flex gap-1.5 flex-wrap">{s.hashtags.slice(0, 3).map((t) => (<span key={t} className="text-xs font-bold text-cyan-300">{t}</span>))}</div>
            <div className="flex items-center gap-2 text-xs text-slate-300"><Music className="w-3 h-3" /><span className="truncate">{s.music}</span></div>
            <p className="text-[10px] text-slate-400">{s.source} • {formatTimeAgo(s.publishedAt)}</p>
            {onOpen && <button onClick={(e) => { e.stopPropagation(); onOpen(s.id); }} className="inline-flex items-center gap-1.5 mt-1 px-3 py-1.5 rounded-full bg-white text-slate-900 text-xs font-bold">Read article <ExternalLink className="w-3 h-3" /></button>}
          </div>
          <div className="flex flex-col items-center gap-3">
            <ActionButton label={formatCount(s.likes + likeDelta)} icon={Heart} active={liked} activeClass="bg-rose-500 text-white border-rose-400" onClick={(e) => { e.stopPropagation(); hapticSuccess(); onLike(s.id); }} />
            <ActionButton label="Discuss" icon={MessageCircle} onClick={(e) => e.stopPropagation()} />
            <ActionButton label={formatCount(s.shares)} icon={Share2} onClick={(e) => { e.stopPropagation(); hapticTap(); if (navigator.share) navigator.share({ title: s.title, text: s.caption, url: s.link }).catch(() => {}); else navigator.clipboard.writeText(s.link).catch(() => {}); }} />
            <ActionButton label={formatCount(s.views)} icon={Eye} onClick={(e) => e.stopPropagation()} subtle />
            <button onClick={(e) => { e.stopPropagation(); hapticTap(); if (navigator.share) navigator.share({ title: s.title, text: s.caption, url: s.link }).catch(() => {}); else navigator.clipboard.writeText(s.link).catch(() => {}); }} className="p-3 rounded-full bg-white/10 backdrop-blur border border-white/10 text-white" aria-label="Share"><Send className="w-5 h-5" /></button>
            <button onClick={(e) => { e.stopPropagation(); setMuted((m) => !m); }} className="p-3 rounded-full bg-white/10 backdrop-blur border border-white/10 text-white" aria-label={muted ? 'Unmute' : 'Mute'}>{muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ActionButton({ label, icon: Icon, onClick, active, activeClass, subtle }: { label: string; icon: React.ComponentType<{ className?: string }>; onClick: (e: React.MouseEvent) => void; active?: boolean; activeClass?: string; subtle?: boolean; }) {
  return (
    <button onClick={onClick} className="flex flex-col items-center gap-1">
      <span className={cn('p-3 rounded-full backdrop-blur border shadow-lg transition-colors', subtle ? 'bg-black/25 text-slate-200 border-white/5' : 'bg-white/10 text-white border-white/10', active && activeClass)}><Icon className="w-5 h-5" /></span>
      <span className={cn('text-[10px] font-bold', subtle ? 'text-slate-300' : 'text-white')}>{label}</span>
    </button>
  );
}

export function ShortsFeed({ videos, articles, onOpenArticle }: Props) {
  const data = normalize(videos, articles);
  const [active, setActive] = useState(0);
  const [likes, setLikes] = useState<Record<string, number>>({});
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const ref = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const root = ref.current; if (!root) return;
    const obs = new IntersectionObserver((entries) => {
      let best = -1, max = 0;
      entries.forEach((e) => { const idx = Number((e.target as HTMLElement).dataset.index); if (e.intersectionRatio > max) { max = e.intersectionRatio; best = idx; } });
      if (best !== -1 && max > 0.6) setActive(best);
    }, { root, threshold: [0.6, 0.8, 0.95] });
    itemRefs.current.forEach((el) => el && obs.observe(el));
    return () => obs.disconnect();
  }, [data.length]);

  const handleLike = useCallback((id: string) => {
    setLiked((prev) => {
      const was = !!prev[id];
      setLikes((p) => ({ ...p, [id]: (p[id] ?? 0) + (was ? -1 : 1) }));
      return { ...prev, [id]: !was };
    });
  }, []);

  useEffect(() => {
    const el = ref.current; if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'j') { e.preventDefault(); el.children[Math.min(active + 1, data.length - 1)]?.scrollIntoView({ behavior: 'smooth' }); }
      if (e.key === 'ArrowUp' || e.key === 'k') { e.preventDefault(); el.children[Math.max(active - 1, 0)]?.scrollIntoView({ behavior: 'smooth' }); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, data.length]);

  if (data.length === 0) return <div className="h-full flex items-center justify-center text-slate-400 text-sm p-8 text-center">No shorts yet</div>;

  return (
    <div ref={ref} className="relative h-full w-full overflow-y-scroll snap-y snap-mandatory scrollbar-hide bg-black overscroll-contain touch-pan-y">
      {data.map((s, idx) => (
        <div key={s.id} data-index={idx} ref={(el) => { itemRefs.current[idx] = el; }} className="h-full w-full snap-center snap-always">
          <ShortItem s={s} isActive={idx === active} onLike={handleLike} liked={!!liked[s.id]} likeDelta={likes[s.id] ?? 0} onOpen={onOpenArticle} />
        </div>
      ))}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur border border-white/10 text-[10px] font-bold text-white/80"><span>{active + 1} / {data.length}</span><span className="opacity-50">• swipe ↑↓</span></div>
    </div>
  );
}
