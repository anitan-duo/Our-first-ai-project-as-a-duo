'use client';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { getArticleImageUrl, getCategoryGradient } from '@/lib/images';
import type { Article } from '@/lib/types';

interface Props {
  article: Article;
  className?: string;
  aspect?: 'video' | 'square' | 'hero';
  priority?: boolean;
  overlay?: boolean;
}

export function ArticleImage({ article, className, aspect = 'video', priority = false, overlay = true }: Props) {
  const [error, setError] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const src = error ? `https://picsum.photos/seed/err-${article.category}/800/450` : getArticleImageUrl(article);
  const aspectClass = aspect === 'hero' ? 'aspect-[16/9] lg:aspect-[16/10]' : aspect === 'square' ? 'aspect-square' : 'aspect-[16/9]';

  return (
    <div className={cn('relative overflow-hidden bg-slate-100 dark:bg-slate-800', aspectClass, className)}>
      <div className={cn('absolute inset-0 bg-gradient-to-br opacity-60', getCategoryGradient(article.category))} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={article.title}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => setError(true)}
        className={cn('absolute inset-0 w-full h-full object-cover transition-opacity duration-500', loaded ? 'opacity-100' : 'opacity-0')}
        sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 640px"
      />
      {!loaded && !error && <div className="absolute inset-0 animate-pulse bg-slate-200/40 dark:bg-slate-700/40" />}
      {overlay && <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent pointer-events-none" />}
    </div>
  );
}
