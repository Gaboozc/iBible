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
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s]/g, '');
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const word = searchParams.get('word')?.trim();
  const version = searchParams.get('version') || 'all';
  const limit = Math.min(parseInt(searchParams.get('limit') || '100'), 500);

  if (!word || word.length < 2) {
    return NextResponse.json({ word: '', occurrences: [], total: 0, bookBreakdown: {} });
  }

  const index = loadIndex();
  const normalizedWord = normalizeText(word);
  
  // Word boundary match
  const wordRegex = new RegExp(`\\b${normalizedWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');

  const occurrences: SearchEntry[] = [];
  const bookBreakdown: Record<string, number> = {};
  let total = 0;

  for (const entry of index) {
    if (version !== 'all' && entry.v !== version) continue;

    const normalizedText = normalizeText(entry.t);
    if (wordRegex.test(normalizedText)) {
      total++;
      const bookKey = `${entry.v}:${entry.b}`;
      bookBreakdown[bookKey] = (bookBreakdown[bookKey] || 0) + 1;
      
      if (occurrences.length < limit) {
        occurrences.push(entry);
      }
    }
  }

  return NextResponse.json({
    word,
    total,
    bookBreakdown,
    occurrences: occurrences.map(r => ({
      version: r.v,
      book: r.b,
      chapter: r.c,
      verse: r.n,
      text: r.t,
    })),
  });
}
