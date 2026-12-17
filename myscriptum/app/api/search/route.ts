import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

interface SearchEntry {
  v: string;
  b: string;
  c: number;
  n: number;
  t: string;
}

let cachedIndex: SearchEntry[] | null = null;

function loadIndex(): SearchEntry[] {
  if (cachedIndex) return cachedIndex;
  const indexPath = path.join(process.cwd(), 'public', 'data', 'search-index.json');
  const raw = fs.readFileSync(indexPath, 'utf-8');
  cachedIndex = JSON.parse(raw) as SearchEntry[];
  return cachedIndex;
}

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // remove diacritics
    .replace(/[^\w\s]/g, ''); // remove punctuation
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const query = searchParams.get('q')?.trim();
  const version = searchParams.get('version') || 'all';
  const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 200);

  if (!query || query.length < 2) {
    return NextResponse.json({ results: [], total: 0 });
  }

  const index = loadIndex();
  const normalizedQuery = normalizeText(query);
  const queryWords = normalizedQuery.split(/\s+/).filter(Boolean);

  const results: SearchEntry[] = [];
  let total = 0;

  for (const entry of index) {
    if (version !== 'all' && entry.v !== version) continue;

    const normalizedText = normalizeText(entry.t);
    const matches = queryWords.every(word => normalizedText.includes(word));

    if (matches) {
      total++;
      if (results.length < limit) {
        results.push(entry);
      }
    }
  }

  return NextResponse.json({
    results: results.map(r => ({
      version: r.v,
      book: r.b,
      chapter: r.c,
      verse: r.n,
      text: r.t,
    })),
    total,
    query,
  });
}
