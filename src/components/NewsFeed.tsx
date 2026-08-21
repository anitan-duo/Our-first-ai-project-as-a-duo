'use client';
import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { AnimatePresence } from 'framer-motion';
import { FeedCard } from './FeedCard';
import { FeedSkeleton } from './FeedSkeleton';
import { EmptyState, ErrorState } from './EmptyState';
import { DeepDiveDrawer } from './DeepDiveDrawer';
import { AudioPlayer } from './AudioPlayer';
import { Header } from './Header';
import { CategoryFilter } from './CategoryFilter';
import { SearchBar } from './SearchBar';
import { BookmarksSheet } from './BookmarksSheet';
import { TabBar } from './TabBar';
import { ShortsFeed } from './ShortsFeed';
import { LocationSelector } from './LocationSelector';
import { PollCard } from './PollCard';
import { QuizCard } from './QuizCard';
import { RashifalCard } from './RashifalCard';
import { TrendingTicker } from './TrendingTicker';
import { OfflineIndicator } from './OfflineIndicator';
import { AIAssistant } from './AIAssistant';
import { useArticles, useBookmarks, useAudio, useReadHistory, useKeyboardNavigation, useFilteredArticles } from '@/hooks/usePulseFeed';
import { useUserProfile } from '@/hooks/useUserProfile';
import { useRecommendations } from '@/hooks/useRecommendations';
import { useEngagementTracker } from '@/hooks/useEngagementTracker';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import type { Category, Article, DrawerState } from '@/lib/types';
import type { FeedTab, Location } from '@/lib/extended-types';
import { SHORT_VIDEOS, DAILY_POLLS, DAILY_QUIZ, DEFAULT_LOCATION } from '@/lib/dainik-data';

import { writeCache } from '@/lib/offline';
import { loadProfile, setLocation as saveLocation, awardPoints } from '@/lib/profile';
import { hapticHeavy, hapticSuccess } from '@/lib/haptics';
import confetti from 'canvas-confetti';
import { useTheme } from '@/components/ThemeProvider';

const CATEGORIES: Category[] = ['All','Weekly','Monthly','India','Tech','AI','Finance','Science','World','National','Politics','Sports','Entertainment','Business','Crime','Lifestyle','International','Local','Rashifal'];

export function NewsFeed() {
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<FeedTab>('briefs');
  const [selectedCategory, setSelectedCategory] = useState<Category>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [drawerState, setDrawerState] = useState<DrawerState>('closed');
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [location, setLocationState] = useState<Location>(DEFAULT_LOCATION);
  const [lowData, setLowData] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const { articles, isLoading, error, refreshArticles, getArticleById, getArticleBodyById, getRelatedArticles, addComment, upvoteComment, likeArticle } = useArticles(540);
  const { bookmarks, toggleBookmark, isBookmarked } = useBookmarks();
  const { audioState, playArticle, pauseAudio, resumeAudio, stopAudio, setSpeed, setVoice, skipForward, skipBackward, seekTo, isAvailable: audioAvailable } = useAudio();
  const { markAsRead, isRead } = useReadHistory();
  const { profile } = useUserProfile();
  const { orderedArticles, scores } = useRecommendations(articles, profile);
  const { trackDwell, trackClick } = useEngagementTracker();
  const network = useNetworkStatus();

  const baseArticles = useMemo(() => (scores.length ? orderedArticles : articles), [orderedArticles, articles, scores]);
  const filteredArticles = useFilteredArticles(baseArticles, selectedCategory, searchQuery);

  const localArticles = useMemo(() => {
    if (activeTab !== 'local') return filteredArticles;
    const exact = baseArticles.filter(a => a.location?.city === location.city);
    const stateFallback = baseArticles.filter(a => a.location?.state === location.state && a.location?.city !== location.city);
    const categoryFiltered = (list: Article[]) => {
      if (selectedCategory==='All') return list;
      if (selectedCategory==='Weekly') return list.filter(a=> new Date(a.publishedAt).getTime() >= Date.now()-7*86400000);
      if (selectedCategory==='Monthly') return list.filter(a=> new Date(a.publishedAt).getTime() >= Date.now()-30*86400000);
      return list.filter(a=> a.category===selectedCategory || a.location?.city===location.city);
    };
    let merged = categoryFiltered(exact);
    if (merged.length < 30) {
      const need = 30 - merged.length;
      merged = [...merged, ...categoryFiltered(stateFallback).slice(0, need)];
    }
    if (merged.length < 30) {
      const generic = categoryFiltered(filteredArticles.filter(a=> a.category==='Local')).slice(0, 30-merged.length);
      merged = [...merged, ...generic];
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      merged = merged.filter(a=> a.title.toLowerCase().includes(q) || a.summary.toLowerCase().includes(q));
    }
    const deduped = Array.from(new Map(merged.map(a => [a.id, a] as const)).values());
    return deduped.slice(0,60);
  }, [activeTab, filteredArticles, baseArticles, location, selectedCategory, searchQuery]);

  const displayArticles = useMemo(() => {
    const src = activeTab === 'local' ? localArticles : filteredArticles;
    return Array.from(new Map(src.map(a => [a.id, a] as const)).values());
  }, [activeTab, localArticles, filteredArticles]);

  useEffect(() => { setCurrentIndex(0); containerRef.current?.scrollTo({ top: 0 }); }, [activeTab, selectedCategory, searchQuery]);

  useEffect(() => {
    const p = loadProfile();
    if (p.preferredLocation) setLocationState(p.preferredLocation);
    setLowData(!!p.lowDataMode);
  }, []);

  useEffect(() => { if (displayArticles[currentIndex]) { markAsRead(displayArticles[currentIndex].id); trackDwell(displayArticles[currentIndex].id, 3); } }, [currentIndex, displayArticles, markAsRead, trackDwell]);

  const scrollToCard = useCallback((index: number) => {
    if (!containerRef.current) return;
    if (window.innerWidth >= 1024) {
      document.getElementById(`article-${displayArticles[index]?.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    containerRef.current.scrollTo({ top: containerRef.current.clientHeight * index, behavior: 'smooth' });
  }, [displayArticles]);

  useEffect(() => {
    if (!isLoading && articles.length) writeCache('articles_snapshot', articles.slice(0,20), 120);
  }, [isLoading, articles]);

  useKeyboardNavigation(currentIndex, displayArticles.length - 1, (index) => { setCurrentIndex(index); scrollToCard(index); });

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    if (window.innerWidth >= 1024 && activeTab === 'briefs') return;
    const c = e.currentTarget; const idx = Math.round(c.scrollTop / c.clientHeight);
    if (idx !== currentIndex && idx >= 0 && idx < displayArticles.length) setCurrentIndex(idx);
  }, [currentIndex, displayArticles.length, activeTab]);

  const handleLike = (id: string) => { likeArticle(id); trackClick(id); };
  const handleBookmark = (id: string) => toggleBookmark(id);
  const handleShare = async (article: Article) => {
    if (navigator.share) { try{ await navigator.share({ title: article.title, text: article.summary, url: article.link }); }catch{} }
    else { await navigator.clipboard.writeText(article.link); confetti({ particleCount: 40, spread:60, origin:{y:0.85}, colors:['#a855f7','#6366f1','#ec4899'] }); }
  };
  const handleDeepDive = (id: string) => { hapticHeavy(); setSelectedArticleId(id); setDrawerState('open'); trackClick(id); };
  const handlePlayAudio = (id: string) => {
    const a = getArticleById(id); if (a && audioAvailable) playArticle(id, getArticleBodyById(id));
  };
  const handleLocationChange = (loc: Location) => { setLocationState(loc); saveLocation(loc); hapticSuccess(); };

  const selectedArticle = selectedArticleId ? getArticleById(selectedArticleId) ?? null : null;
  const selectedBody = selectedArticleId ? getArticleBodyById(selectedArticleId) : '';
  const related = selectedArticleId ? getRelatedArticles(selectedArticleId) : [];

  const categoryCounts = useMemo(() => CATEGORIES.reduce((acc, cat) => {
    if (cat === 'All') acc[cat] = baseArticles.length;
    else if (cat === 'Weekly') acc[cat] = baseArticles.filter(a => new Date(a.publishedAt).getTime() >= Date.now() - 7*86400000).length;
    else if (cat === 'Monthly') acc[cat] = baseArticles.filter(a => new Date(a.publishedAt).getTime() >= Date.now() - 30*86400000).length;
    else acc[cat] = baseArticles.filter(a => a.category === cat).length;
    return acc;
  }, {} as Record<Category, number>), [baseArticles]);

  if (error) return <ErrorState onRetry={refreshArticles} />;

  return (
    <div className="h-[100dvh] flex flex-col min-h-0 overflow-hidden bg-[var(--background)]">
      <Header theme={theme} bookmarkCount={bookmarks.length} onToggleTheme={toggleTheme} onRefresh={refreshArticles} onShowBookmarks={()=>setShowBookmarks(true)} />
      <div className="shrink-0 px-4 py-2.5 flex items-center gap-2 border-b bg-[var(--card)] border-[var(--border)]">
        <div className="flex-1"><SearchBar value={searchQuery} onChange={setSearchQuery} placeholder="Search news, topics, cities..." /></div>
        <LocationSelector location={location} onChange={handleLocationChange} />
      </div>
      <TrendingTicker articles={baseArticles.slice(0,8)} />
      <TabBar active={activeTab} onChange={setActiveTab} />
      {activeTab==='briefs' && (
        <CategoryFilter categories={CATEGORIES} selectedCategory={selectedCategory} categoryCounts={categoryCounts} onSelect={setSelectedCategory} />
      )}
      <div className="shrink-0 flex items-center justify-between px-4 py-1.5 border-b gap-2 bg-slate-100 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800/40">
        <OfflineIndicator status={network} lowDataMode={lowData} cachedArticles={baseArticles.length} />
        <button onClick={()=>{const v=!lowData; setLowData(v); try{const p=loadProfile(); p.lowDataMode=v; localStorage.setItem('pulsofeed_user_profile_v1', JSON.stringify(p));}catch{}}} className={`cursor-pointer text-[10px] px-3 py-1.5 rounded-full border flex-shrink-0 font-bold transition-all hover:scale-105 active:scale-95 ${lowData ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-500/30' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700'}`}>Low-Data {lowData?'On':'Off'}</button>
      </div>

      <div ref={containerRef} onScroll={handleScroll} className={`flex-1 min-h-0 overflow-y-auto overscroll-contain scrollbar-hide bg-[#f8fafc] dark:bg-[#020617] ${activeTab==='briefs' ? 'lg:snap-none' : 'snap-none'}`} style={{scrollBehavior:'smooth'}}>
        {activeTab==='briefs' && !isLoading && (
          <div className="hidden lg:flex items-center justify-between px-8 pt-6 pb-2 max-w-[1600px] mx-auto">
            <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">Today&apos;s Briefs <span className="ml-2 text-sm font-bold px-2.5 py-1 rounded-full bg-violet-600 text-white align-middle">{displayArticles.length}</span></h2>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400"><span className="hidden xl:inline">Press J/K or ↑/↓ to navigate • </span><span>{currentIndex+1} / {displayArticles.length}</span></div>
          </div>
        )}
        <AnimatePresence mode="popLayout">
          {isLoading ? <div className="p-4"><FeedSkeleton key="skeleton" /></div> : (
            <>
              {activeTab==='briefs' && (displayArticles.length===0 ? <EmptyState key="empty" onRefresh={refreshArticles} /> : (
                <>
                <div className="lg:hidden">
                {displayArticles.map((article, idx)=>(
                <div key={article.id} id={`article-${article.id}`} className="relative">
                  <FeedCard variant={idx===0?'hero':'standard'} priority={idx<2} article={article} isActive={idx===currentIndex} isBookmarked={isBookmarked(article.id)} isRead={isRead(article.id)} onLike={()=>handleLike(article.id)} onBookmark={()=>handleBookmark(article.id)} onShare={()=>handleShare(article)} onDeepDive={()=>handleDeepDive(article.id)} onInteraction={()=>trackClick(article.id)} />
                  <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 lg:hidden">
                    <button onClick={()=>handlePlayAudio(article.id)} className="cursor-pointer px-3 py-1.5 rounded-full bg-slate-900/80 backdrop-blur border border-slate-700/60 text-[11px] font-bold text-purple-300">▶ Listen</button>
                    {idx===currentIndex && scores.find(s=>s.articleId===article.id) && <span className="px-2 py-1 rounded-full bg-purple-500/20 text-[10px] text-purple-200 border border-purple-500/30">For you • {(scores.find(s=>s.articleId===article.id)!.score*100).toFixed(0)}%</span>}
                  </div>
                </div>
              ))}
                </div>
                <div className="hidden lg:block max-w-[1600px] mx-auto px-8 pb-8">
                  {displayArticles.length>0 && (
                    <div className="pt-6">
                      <div className="mb-6"><FeedCard variant="hero" priority article={displayArticles[0]} isActive={0===currentIndex} isBookmarked={isBookmarked(displayArticles[0].id)} isRead={isRead(displayArticles[0].id)} onLike={()=>handleLike(displayArticles[0].id)} onBookmark={()=>handleBookmark(displayArticles[0].id)} onShare={()=>handleShare(displayArticles[0])} onDeepDive={()=>handleDeepDive(displayArticles[0].id)} /></div>
                      <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-6">
                        {displayArticles.slice(1,7).map((article, idx)=>(
                          <div key={article.id} id={`article-${article.id}`} className="h-fit"><FeedCard article={article} isActive={idx+1===currentIndex} isBookmarked={isBookmarked(article.id)} isRead={isRead(article.id)} onLike={()=>handleLike(article.id)} onBookmark={()=>handleBookmark(article.id)} onShare={()=>handleShare(article)} onDeepDive={()=>handleDeepDive(article.id)} onInteraction={()=>trackClick(article.id)} /><div className="flex justify-center mt-3"><button onClick={()=>handlePlayAudio(article.id)} className="px-4 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-violet-600 dark:text-violet-300 shadow-sm">▶ Listen • {article.readTime} min</button></div></div>
                        ))}
                      </div>
                      {displayArticles.length>7 && <div className="mt-8 border-t border-slate-200 dark:border-slate-800 pt-6"><h3 className="text-sm font-black tracking-widest uppercase text-slate-500 mb-4">More Briefs</h3><div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-6">{displayArticles.slice(7).map((article, idx)=>(<div key={article.id} className="h-fit"><FeedCard article={article} isActive={idx+7===currentIndex} isBookmarked={isBookmarked(article.id)} isRead={isRead(article.id)} onLike={()=>handleLike(article.id)} onBookmark={()=>handleBookmark(article.id)} onShare={()=>handleShare(article)} onDeepDive={()=>handleDeepDive(article.id)} /><div className="flex justify-center mt-3"><button onClick={()=>handlePlayAudio(article.id)} className="px-4 py-1.5 rounded-full bg-white dark:bg-slate-900 border text-xs font-bold text-violet-600 dark:text-violet-300">▶ Listen</button></div></div>))}</div></div>}
                      <div className="mt-8 grid lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"><h4 className="text-sm font-black tracking-tight text-slate-900 dark:text-white mb-3">Trending in {location.city}</h4><div className="space-y-2">{displayArticles.filter(a=>a.location?.city===location.city).slice(0,3).map(a=>(<button key={a.id} onClick={()=>handleDeepDive(a.id)} className="w-full text-left flex gap-3 p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800"><div className="w-16 h-16 rounded-lg bg-slate-200 dark:bg-slate-700 shrink-0 overflow-hidden"><img src={a.image} alt="" className="w-full h-full object-cover" loading="lazy" /></div><div className="min-w-0"><p className="text-xs font-bold line-clamp-2 text-slate-900 dark:text-white">{a.title}</p><p className="text-[11px] text-slate-500">{a.source} • {a.readTime} min</p></div></button>))}</div></div>
                        <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-600 to-indigo-600 p-5 text-white"><h4 className="font-black">Shorts Preview</h4><p className="text-sm opacity-80 mt-1 line-clamp-2">Swipe vertical stories with real visuals — now powered by article images</p><button onClick={()=>setActiveTab('shorts')} className="mt-3 px-4 py-2 rounded-full bg-white text-violet-700 text-sm font-bold">Open Shorts →</button></div>
                      </div>
                    </div>
                  )}
                </div>
                </>
              ))}
              {activeTab==='shorts' && <div key="shorts" className="h-[calc(100vh-240px)] lg:h-[calc(100vh-180px)] min-h-[500px]"><ShortsFeed videos={SHORT_VIDEOS} articles={baseArticles.slice(0,8)} onOpenArticle={(id)=>handleDeepDive(id)} /></div>}
              {activeTab==='local' && (
                <div key="local" className="min-h-full p-4 space-y-4">
                  <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-500/10 to-orange-500/10 p-4">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">📍 Hyper-Local — {location.city}, {location.district}, {location.state}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">Every Indian city covered • {displayArticles.length} stories for {location.city} • All categories synced</p>
                    <p className="text-[10px] text-amber-600 dark:text-amber-300/80 mt-1">Tap city selector above to switch to ANY city in India (200+ cities)</p>
                  </div>
                  <CategoryFilter categories={CATEGORIES} selectedCategory={selectedCategory} categoryCounts={categoryCounts} onSelect={setSelectedCategory} />
                  {displayArticles.length===0 ? <p className="text-sm text-slate-500 text-center py-8">No stories yet for this filter — try All categories</p> : displayArticles.map(a=> (
                    <div key={a.id} onClick={()=>handleDeepDive(a.id)} className="rounded-2xl border border-slate-200 dark:border-slate-800/60 bg-white dark:bg-slate-900/70 p-4 hover:border-purple-500/40 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900 transition-all active:scale-[0.98]">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] px-2 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">{a.category}</span>
                        <span className="text-[10px] px-2 py-1 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/20">{a.location?.city ?? location.city} • {a.location?.state ?? location.state}</span>
                        <span className="text-[10px] text-slate-500">{new Date(a.publishedAt).toLocaleDateString('en-IN',{day:'2-digit',month:'short'})}</span>
                      </div>
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-white mt-2 leading-tight">{a.title}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{a.summary}</p>
                      <div className="flex items-center gap-3 mt-2 text-[11px] text-slate-500">
                        <span>{a.source}</span><span>•</span><span>{a.readTime} min</span><span>•</span><span onClick={(e)=>{e.stopPropagation(); handlePlayAudio(a.id)}} className="cursor-pointer text-purple-400 hover:text-purple-300">▶ Listen</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {activeTab==='engage' && (
                <div key="engage" className="min-h-full p-4 space-y-4 overflow-y-auto">
                  <div className="rounded-2xl border border-purple-500/30 bg-gradient-to-br from-purple-500/15 to-indigo-500/10 p-4">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">Community • Polls, Quiz & Rewards</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">Vote daily, play quiz, earn points. Streaks & reward points synced to your profile.</p>
                    <p className="text-xs text-purple-600 dark:text-purple-300 mt-2">Your points: {profile?.rewardPoints ?? loadProfile().rewardPoints} • Streak: {profile?.streaks ?? 0} 🔥</p>
                  </div>
                  {DAILY_POLLS.map(p=> <PollCard key={p.id} poll={p} onVoted={()=>{ awardPoints(5); confetti({particleCount:20, spread:50, origin:{y:0.7}}); }} />)}
                  <QuizCard questions={DAILY_QUIZ} onComplete={(s)=>{ awardPoints(s*10); if(s>=2) hapticSuccess(); }} />
                </div>
              )}
              {activeTab==='rashifal' && (
                <div key="rashifal" className="min-h-full p-4 space-y-4 overflow-y-auto">
                  <RashifalCard />
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-800/60 bg-white dark:bg-slate-900/60 p-4">
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Lifestyle & Rashifal Picks</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Daily horoscope, fashion, health & food stories — curated for your city.</p>
                    <div className="mt-3 grid gap-2">
                      {baseArticles.filter(a=>['Lifestyle','Entertainment'].includes(a.category)).slice(0,3).map(a=> (
                        <div key={a.id} onClick={()=>handleDeepDive(a.id)} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3 cursor-pointer hover:border-purple-500/30">
                          <p className="text-xs font-semibold text-slate-900 dark:text-white">{a.title}</p><p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">{a.summary}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </AnimatePresence>
      </div>

      <DeepDiveDrawer article={selectedArticle} articleBody={selectedBody} isOpen={drawerState!=='closed'} drawerState={drawerState} relatedArticles={related} onClose={()=>setDrawerState('closed')} onStateChange={setDrawerState} onAddComment={(author,content)=>{ if(selectedArticleId) addComment(selectedArticleId,author,content); }} onUpvoteComment={(cid)=>{ if(selectedArticleId) upvoteComment(selectedArticleId,cid);}} onReadRelated={(id)=>{ const idx=displayArticles.findIndex(a=>a.id===id); if(idx>=0){ setCurrentIndex(idx); scrollToCard(idx); setDrawerState('closed'); setSelectedArticleId(null);} }} />

      <AnimatePresence>{audioState.currentArticleId && (
        <AudioPlayer audioState={audioState} articleTitle={getArticleById(audioState.currentArticleId)?.title || null} onPlay={()=>resumeAudio()} onPause={pauseAudio} onStop={stopAudio} onSkipForward={()=>skipForward()} onSkipBackward={()=>skipBackward()} onSeek={seekTo} onSpeedChange={setSpeed} onVoiceChange={setVoice} />
      )}</AnimatePresence>

      <BookmarksSheet isOpen={showBookmarks} bookmarks={bookmarks} articles={baseArticles} onClose={()=>setShowBookmarks(false)} onRemoveBookmark={(id)=>toggleBookmark(id)} onSelectArticle={(id)=>{ const idx=displayArticles.findIndex(a=>a.id===id); if(idx>=0){ setCurrentIndex(idx); scrollToCard(idx); setActiveTab('briefs'); }}} />

      {displayArticles.length>0 && activeTab==='briefs' && (
        <div className="absolute bottom-20 right-4 z-30 pointer-events-none"><span className="text-xs font-medium text-slate-600 dark:text-slate-400 bg-white/90 dark:bg-slate-900/80 px-2 py-1 rounded-full border border-slate-200 dark:border-slate-800 shadow-sm">{currentIndex+1} / {displayArticles.length}</span></div>
      )}

      {selectedArticle && <AIAssistant articleId={selectedArticle.id} title={selectedArticle.title} summary={selectedArticle.summary} bullets={selectedArticle.bullets} />}
    </div>
  );
}
