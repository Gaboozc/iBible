'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ChevronLeft, Brain, Plus, Trash2, Eye, EyeOff, Trophy } from 'lucide-react';
import { useTheme, getColors } from '@/lib/contexts/ThemeContext';
import { useLanguage } from '@/lib/contexts/LanguageContext';
import { STORAGE_KEYS } from '@/lib/storage/keys';

interface MemoryVerse {
  id: string;
  reference: string;
  text: string;
  addedAt: string;
  lastPracticed?: string;
  correctStreak: number;
  level: 0 | 1 | 2 | 3; // 0=new, 1=learning, 2=reviewing, 3=mastered
}

const STORAGE_KEY = STORAGE_KEYS.memorization;

function loadVerses(): MemoryVerse[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function saveVerses(verses: MemoryVerse[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(verses));
}

type PracticeMode = 'first-letter' | 'fill-blank' | 'full-recall';

function generateFirstLetterHint(text: string): string {
  return text.replace(/\b\w+/g, (word) => {
    if (word.length <= 2) return word;
    return word[0] + '_'.repeat(word.length - 1);
  });
}

function generateFillBlank(text: string): { display: string; blanks: string[] } {
  const words = text.split(/\s+/);
  const blanks: string[] = [];
  const display = words.map((word, i) => {
    // Blank out every 3rd word
    if ((i + 1) % 3 === 0) {
      blanks.push(word);
      return '______';
    }
    return word;
  }).join(' ');
  return { display, blanks };
}

export default function MemorizePage() {
  const { mode } = useTheme();
  const { language } = useLanguage();
  const palette = getColors(mode);
  const es = language === 'es';

  const [verses, setVerses] = useState<MemoryVerse[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newRef, setNewRef] = useState('');
  const [newText, setNewText] = useState('');
  const [practiceVerse, setPracticeVerse] = useState<MemoryVerse | null>(null);
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('first-letter');
  const [showAnswer, setShowAnswer] = useState(false);
  const [userInput, setUserInput] = useState('');

  // One-time client-side load from localStorage on mount (SSR returns nothing).
  // eslint-disable-next-line react-hooks/set-state-in-effect -- mount-only external read, no cascading renders
  useEffect(() => { setVerses(loadVerses()); }, []);

  const addVerse = () => {
    if (!newRef.trim() || !newText.trim()) return;
    const verse: MemoryVerse = {
      id: Date.now().toString(36),
      reference: newRef.trim(),
      text: newText.trim(),
      addedAt: new Date().toISOString(),
      correctStreak: 0,
      level: 0,
    };
    const updated = [...verses, verse];
    setVerses(updated);
    saveVerses(updated);
    setNewRef('');
    setNewText('');
    setIsAdding(false);
  };

  const deleteVerse = (id: string) => {
    const updated = verses.filter(v => v.id !== id);
    setVerses(updated);
    saveVerses(updated);
  };

  const startPractice = useCallback(() => {
    // Pick verse with lowest level, or oldest practice
    const sorted = [...verses].sort((a, b) => {
      if (a.level !== b.level) return a.level - b.level;
      const aTime = a.lastPracticed ? new Date(a.lastPracticed).getTime() : 0;
      const bTime = b.lastPracticed ? new Date(b.lastPracticed).getTime() : 0;
      return aTime - bTime;
    });
    if (sorted.length === 0) return;
    
    const verse = sorted[0];
    setPracticeVerse(verse);
    setShowAnswer(false);
    setUserInput('');
    
    // Set mode based on level
    if (verse.level <= 1) setPracticeMode('first-letter');
    else if (verse.level === 2) setPracticeMode('fill-blank');
    else setPracticeMode('full-recall');
  }, [verses]);

  const markPractice = (correct: boolean) => {
    if (!practiceVerse) return;
    const updated = verses.map(v => {
      if (v.id !== practiceVerse.id) return v;
      const newStreak = correct ? v.correctStreak + 1 : 0;
      let newLevel = v.level;
      if (correct && newStreak >= 3 && v.level < 3) newLevel = (v.level + 1) as 0 | 1 | 2 | 3;
      if (!correct && v.level > 0) newLevel = (v.level - 1) as 0 | 1 | 2 | 3;
      return {
        ...v,
        correctStreak: newStreak,
        level: newLevel,
        lastPracticed: new Date().toISOString(),
      };
    });
    setVerses(updated);
    saveVerses(updated);
    setPracticeVerse(null);
  };

  const levelLabels = es
    ? ['Nuevo', 'Aprendiendo', 'Repasando', 'Dominado']
    : ['New', 'Learning', 'Reviewing', 'Mastered'];
  
  const levelColors = ['#ef4444', '#f59e0b', '#3b82f6', '#22c55e'];

  const masteredCount = verses.filter(v => v.level === 3).length;

  return (
    <div className="min-h-screen" style={{ backgroundColor: palette.bg.primary }}>
      <header className="sticky top-0 z-50 border-b" style={{ backgroundColor: palette.bg.header, borderColor: palette.accent.primary }}>
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link href="/home" className="p-2 rounded-lg transition" style={{ color: palette.text.light }}>
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div className="flex-1">
            <h1 className="text-sm font-bold" style={{ color: palette.text.light }}>
              {es ? 'Memorización' : 'Memorization'}
            </h1>
          </div>
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg"
            style={{ backgroundColor: palette.accent.primary, color: palette.bg.primary }}
          >
            <Plus className="h-3 w-3" /> {es ? 'Agregar' : 'Add'}
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-4">
        {/* Stats */}
        {verses.length > 0 && !practiceVerse && (
          <div className="flex gap-3 mb-4">
            <div className="flex-1 p-3 rounded-lg border text-center" style={{ backgroundColor: palette.bg.secondary, borderColor: palette.accent.primary + '40' }}>
              <p className="text-2xl font-bold" style={{ color: palette.accent.primary }}>{verses.length}</p>
              <p className="text-[10px]" style={{ color: palette.text.primary, opacity: 0.6 }}>{es ? 'Versículos' : 'Verses'}</p>
            </div>
            <div className="flex-1 p-3 rounded-lg border text-center" style={{ backgroundColor: palette.bg.secondary, borderColor: palette.accent.primary + '40' }}>
              <p className="text-2xl font-bold" style={{ color: '#22c55e' }}>{masteredCount}</p>
              <p className="text-[10px]" style={{ color: palette.text.primary, opacity: 0.6 }}>{es ? 'Dominados' : 'Mastered'}</p>
            </div>
            <button
              onClick={startPractice}
              className="flex-1 p-3 rounded-lg flex flex-col items-center gap-1 transition hover:opacity-90"
              style={{ backgroundColor: palette.accent.primary, color: palette.bg.primary }}
            >
              <Brain className="h-6 w-6" />
              <span className="text-[10px] font-medium">{es ? 'Practicar' : 'Practice'}</span>
            </button>
          </div>
        )}

        {/* Practice mode */}
        {practiceVerse && (
          <div className="space-y-4 mb-6">
            <div className="p-4 rounded-lg border" style={{ backgroundColor: palette.bg.secondary, borderColor: palette.accent.primary }}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold" style={{ color: palette.accent.primary }}>{practiceVerse.reference}</span>
                <span className="text-[10px] px-2 py-0.5 rounded" style={{ backgroundColor: levelColors[practiceVerse.level] + '20', color: levelColors[practiceVerse.level] }}>
                  {practiceMode === 'first-letter' ? (es ? 'Primera letra' : 'First letter') :
                   practiceMode === 'fill-blank' ? (es ? 'Rellenar' : 'Fill blank') :
                   (es ? 'Recitación' : 'Full recall')}
                </span>
              </div>

              {practiceMode === 'first-letter' && (
                <p className="text-sm leading-relaxed font-mono" style={{ color: palette.text.primary }}>
                  {showAnswer ? practiceVerse.text : generateFirstLetterHint(practiceVerse.text)}
                </p>
              )}

              {practiceMode === 'fill-blank' && (
                <p className="text-sm leading-relaxed" style={{ color: palette.text.primary }}>
                  {showAnswer ? practiceVerse.text : generateFillBlank(practiceVerse.text).display}
                </p>
              )}

              {practiceMode === 'full-recall' && (
                <div className="space-y-2">
                  <p className="text-sm italic" style={{ color: palette.text.primary, opacity: 0.5 }}>
                    {es ? 'Escribe el versículo de memoria:' : 'Write the verse from memory:'}
                  </p>
                  <textarea
                    value={userInput}
                    onChange={e => setUserInput(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 text-sm rounded-lg border outline-none resize-y"
                    style={{ borderColor: palette.accent.primary + '40', color: palette.text.primary, backgroundColor: palette.bg.primary }}
                  />
                  {showAnswer && (
                    <div className="p-3 rounded-lg border-l-2" style={{ borderColor: '#22c55e', backgroundColor: '#22c55e10' }}>
                      <p className="text-xs font-bold mb-1" style={{ color: '#22c55e' }}>{es ? 'Respuesta correcta:' : 'Correct answer:'}</p>
                      <p className="text-sm" style={{ color: palette.text.primary }}>{practiceVerse.text}</p>
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center gap-2 mt-4">
                <button
                  onClick={() => setShowAnswer(!showAnswer)}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg border transition"
                  style={{ borderColor: palette.accent.primary, color: palette.text.primary }}
                >
                  {showAnswer ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                  {showAnswer ? (es ? 'Ocultar' : 'Hide') : (es ? 'Revelar' : 'Reveal')}
                </button>
                <div className="flex-1" />
                <button
                  onClick={() => markPractice(false)}
                  className="px-3 py-1.5 text-xs rounded-lg transition"
                  style={{ backgroundColor: '#ef444420', color: '#ef4444' }}
                >
                  {es ? 'Repetir' : 'Retry'}
                </button>
                <button
                  onClick={() => markPractice(true)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg transition"
                  style={{ backgroundColor: '#22c55e', color: '#fff' }}
                >
                  {es ? 'Correcto ✓' : 'Correct ✓'}
                </button>
              </div>
            </div>
            <button
              onClick={() => setPracticeVerse(null)}
              className="w-full text-center text-xs py-2 transition"
              style={{ color: palette.text.primary, opacity: 0.5 }}
            >
              {es ? 'Salir de práctica' : 'Exit practice'}
            </button>
          </div>
        )}

        {/* Add form */}
        {isAdding && (
          <div className="space-y-3 mb-6 p-4 rounded-lg border" style={{ backgroundColor: palette.bg.secondary, borderColor: palette.accent.primary }}>
            <input
              value={newRef}
              onChange={e => setNewRef(e.target.value)}
              placeholder={es ? 'Referencia (ej: Juan 3:16)' : 'Reference (e.g. John 3:16)'}
              className="w-full px-3 py-2 text-sm rounded-lg border outline-none"
              style={{ borderColor: palette.accent.primary + '40', color: palette.text.primary, backgroundColor: palette.bg.primary }}
            />
            <textarea
              value={newText}
              onChange={e => setNewText(e.target.value)}
              placeholder={es ? 'Escribe el versículo...' : 'Write the verse...'}
              rows={3}
              className="w-full px-3 py-2 text-sm rounded-lg border outline-none resize-y"
              style={{ borderColor: palette.accent.primary + '40', color: palette.text.primary, backgroundColor: palette.bg.primary }}
            />
            <div className="flex gap-2 justify-end">
              <button onClick={() => setIsAdding(false)} className="px-3 py-1.5 text-xs rounded-lg border transition" style={{ borderColor: palette.accent.primary, color: palette.text.primary }}>
                {es ? 'Cancelar' : 'Cancel'}
              </button>
              <button onClick={addVerse} className="px-3 py-1.5 text-xs font-medium rounded-lg transition" style={{ backgroundColor: palette.accent.primary, color: palette.bg.primary }}>
                {es ? 'Guardar' : 'Save'}
              </button>
            </div>
          </div>
        )}

        {/* Verse list */}
        {!practiceVerse && (
          <div className="space-y-2">
            {verses.length === 0 && !isAdding && (
              <div className="text-center py-16">
                <Brain className="h-16 w-16 mx-auto mb-4 opacity-10" style={{ color: palette.text.primary }} />
                <p className="text-sm" style={{ color: palette.text.primary, opacity: 0.6 }}>
                  {es ? 'Agrega versículos para memorizar' : 'Add verses to memorize'}
                </p>
              </div>
            )}
            {verses.map(verse => (
              <div
                key={verse.id}
                className="rounded-lg border p-3"
                style={{ backgroundColor: palette.bg.secondary, borderColor: palette.accent.primary + '30' }}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold" style={{ color: palette.accent.primary }}>{verse.reference}</span>
                  <span
                    className="text-[10px] px-1.5 py-0.5 rounded font-medium"
                    style={{ backgroundColor: levelColors[verse.level] + '20', color: levelColors[verse.level] }}
                  >
                    {levelLabels[verse.level]}
                  </span>
                  {verse.level === 3 && <Trophy className="h-3 w-3" style={{ color: '#22c55e' }} />}
                  <div className="flex-1" />
                  <button onClick={() => deleteVerse(verse.id)} className="p-1 text-red-400 hover:text-red-600">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: palette.text.primary }}>
                  {verse.text.slice(0, 120)}{verse.text.length > 120 ? '...' : ''}
                </p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
