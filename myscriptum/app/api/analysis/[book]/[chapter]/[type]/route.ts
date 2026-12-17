import { NextResponse } from 'next/server';
import { toEnglishSlug } from '@/lib/bible/slugMap';

export const runtime = 'nodejs';

interface RouteParams {
  book: string;
  chapter: string;
  type: string;
}

const ANALYSIS_TYPE_MAP = {
  analysis: 'analysis',
  context: 'context',
  etymology: 'etymology',
  connections: 'connections',
  questions: 'questions',
} as const;

type AnalysisType = keyof typeof ANALYSIS_TYPE_MAP;

function isAnalysisType(value: string): value is AnalysisType {
  return value in ANALYSIS_TYPE_MAP;
}

const BOOK_FOLDER_ALIASES: Record<string, string> = {
  genesis: 'genesis',
  exodus: 'exodus',
  exodo: 'exodus',
  levitico: 'leviticus',
  numeros: 'numbers',
  deuteronomio: 'deuteronomy',
  josue: 'joshua',
  jueces: 'judges',
  rut: 'ruth',
  salmos: 'psalms',
  proverbios: 'proverbs',
  eclesiastes: 'ecclesiastes',
  cantares: 'song-of-songs',
  isaias: 'isaiah',
  jeremias: 'jeremiah',
  lamentaciones: 'lamentations',
  ezequiel: 'ezekiel',
  daniel: 'daniel',
  jonas: 'jonah',
  mateo: 'matthew',
  marcos: 'mark',
  lucas: 'luke',
  juan: 'john',
  hechos: 'acts',
  romanos: 'romans',
};

function resolveAnalysisBookFolder(book: string): string {
  const englishSlug = toEnglishSlug(book);
  return BOOK_FOLDER_ALIASES[englishSlug] ?? englishSlug;
}

export async function GET(request: Request, { params }: { params: Promise<RouteParams> }) {
  const resolvedParams = await params;
  const { book, chapter, type } = resolvedParams;

  try {
    const chapterNum = parseInt(chapter, 10);
    
    if (!book || !type || isNaN(chapterNum) || chapterNum < 1 || !isAnalysisType(type)) {
      return NextResponse.json({ error: 'Invalid parameters' }, { status: 400 });
    }
    const resolvedBook = resolveAnalysisBookFolder(book);
    const resolvedType = ANALYSIS_TYPE_MAP[type];
    
    const dataUrl = new URL(`/data/bible/${resolvedType}/${resolvedBook}/${chapterNum}.json`, request.url);
    const dataResponse = await fetch(dataUrl, { cache: 'force-cache' });

    if (!dataResponse.ok) {
      if (dataResponse.status === 404) {
        return NextResponse.json({ error: 'Not found' }, { status: 404 });
      }
      return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }

    const data = await dataResponse.json();

    return NextResponse.json(data);
  } catch (error) {
    console.error('analysis API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
