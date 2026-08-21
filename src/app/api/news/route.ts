import { NextResponse } from 'next/server';
import { fetchAllFeeds } from '@/lib/rss';

export const dynamic = 'force-dynamic';
export const revalidate = 300;

function clampLimit(limit: number): number {
  if (!Number.isFinite(limit) || limit < 1) return 20;
  return Math.min(limit, 200);
}

function clampSearch(search: string): string {
  return search.slice(0, 100).trim();
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category');
  const search = clampSearch(searchParams.get('search') || '');
  const limit = clampLimit(parseInt(searchParams.get('limit') || '20', 10));

  try {
    let articles = await fetchAllFeeds();

    articles.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

    if (category && category !== 'All') {
      articles = articles.filter(a => a.category === category);
    }

    if (search) {
      const searchLower = search.toLowerCase();
      articles = articles.filter(
        a =>
          a.title.toLowerCase().includes(searchLower) ||
          a.summary.toLowerCase().includes(searchLower) ||
          a.bullets.some(b => b.toLowerCase().includes(searchLower))
      );
    }

    articles = articles.slice(0, limit);

    const categoryCounts = articles.reduce((acc, article) => {
      acc[article.category] = (acc[article.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return NextResponse.json({
      success: true,
      data: articles,
      count: articles.length,
      categoryCounts,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error in /api/news:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch news feeds',
        data: [],
        count: 0,
        categoryCounts: {},
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}