'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft, BookOpen, PenLine, Calendar, Trash2 } from 'lucide-react';
import { useTheme, getColors } from '@/lib/contexts/ThemeContext';
import { useLanguage } from '@/lib/contexts/LanguageContext';
import { STORAGE_KEYS } from '@/lib/storage/keys';

interface SOAPEntry {
  id: string;
  date: string;
  reference: string; // e.g. "genesis:1"
  scripture: string; // S - selected verse text
  observation: string; // O - what did I observe?
  application: string; // A - how does it apply?
  prayer: string; // P - prayer response
}

const STORAGE_KEY = STORAGE_KEYS.journal;

function loadEntries(): SOAPEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function saveEntries(entries: SOAPEntry[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}

export default function SOAPJournalPage() {
  const { mode } = useTheme();
  const { language } = useLanguage();
  const palette = getColors(mode);

  const [entries, setEntries] = useState<SOAPEntry[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<string | null>(null);
  const [form, setForm] = useState({ reference: '', scripture: '', observation: '', application: '', prayer: '' });

  // One-time client-side load from localStorage on mount (SSR returns nothing).
  // eslint-disable-next-line react-hooks/set-state-in-effect -- mount-only external read, no cascading renders
  useEffect(() => { setEntries(loadEntries()); }, []);

  const handleSave = () => {
    if (!form.scripture.trim()) return;
    const entry: SOAPEntry = {
      id: Date.now().toString(36),
      date: new Date().toISOString(),
      ...form,
    };
    const updated = [entry, ...entries];
    setEntries(updated);
    saveEntries(updated);
    setForm({ reference: '', scripture: '', observation: '', application: '', prayer: '' });
    setIsCreating(false);
    setSelectedEntry(entry.id);
  };

  const handleDelete = (id: string) => {
    const updated = entries.filter(e => e.id !== id);
    setEntries(updated);
    saveEntries(updated);
    if (selectedEntry === id) setSelectedEntry(null);
  };

  const es = language === 'es';
  const labels = {
    title: es ? 'Diario Devocional SOAP' : 'SOAP Devotional Journal',
    newEntry: es ? 'Nueva Entrada' : 'New Entry',
    scripture: es ? 'S — Escritura' : 'S — Scripture',
    scriptureHint: es ? 'Escribe el versículo que te habló...' : 'Write the verse that spoke to you...',
    observation: es ? 'O — Observación' : 'O — Observation',
    observationHint: es ? '¿Qué observas en este texto?' : 'What do you observe in this text?',
    application: es ? 'A — Aplicación' : 'A — Application',
    applicationHint: es ? '¿Cómo se aplica a tu vida?' : 'How does it apply to your life?',
    prayer: es ? 'P — Oración' : 'P — Prayer',
    prayerHint: es ? 'Escribe tu oración de respuesta...' : 'Write your prayer response...',
    reference: es ? 'Referencia bíblica' : 'Bible reference',
    referenceHint: es ? 'Ej: Salmos 23:1-3' : 'E.g. Psalm 23:1-3',
    save: es ? 'Guardar' : 'Save',
    cancel: es ? 'Cancelar' : 'Cancel',
    empty: es ? 'Comienza tu diario devocional escribiendo tu primera reflexión SOAP' : 'Start your devotional journal by writing your first SOAP reflection',
    delete: es ? '¿Eliminar esta entrada?' : 'Delete this entry?',
  };

  const viewEntry = entries.find(e => e.id === selectedEntry);

  return (
    <div className="min-h-screen" style={{ backgroundColor: palette.bg.primary }}>
      <header className="sticky top-0 z-50 border-b" style={{ backgroundColor: palette.bg.header, borderColor: palette.accent.primary }}>
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link href="/home" className="p-2 rounded-lg transition" style={{ color: palette.text.light }}>
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div className="flex-1">
            <h1 className="text-sm font-bold" style={{ color: palette.text.light }}>{labels.title}</h1>
          </div>
          {!isCreating && (
            <button
              onClick={() => { setIsCreating(true); setSelectedEntry(null); }}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg transition"
              style={{ backgroundColor: palette.accent.primary, color: palette.bg.primary }}
            >
              <PenLine className="h-3 w-3" />
              {labels.newEntry}
            </button>
          )}
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-4">
        {/* New Entry Form */}
        {isCreating && (
          <div className="space-y-4 mb-6 p-4 rounded-lg border" style={{ backgroundColor: palette.bg.secondary, borderColor: palette.accent.primary }}>
            <div>
              <label className="text-xs font-semibold mb-1 block" style={{ color: palette.text.secondary }}>{labels.reference}</label>
              <input
                value={form.reference}
                onChange={e => setForm(f => ({ ...f, reference: e.target.value }))}
                placeholder={labels.referenceHint}
                className="w-full px-3 py-2 text-sm rounded-lg border outline-none"
                style={{ borderColor: palette.accent.primary + '40', color: palette.text.primary, backgroundColor: palette.bg.primary }}
              />
            </div>
            {[
              { key: 'scripture' as const, label: labels.scripture, hint: labels.scriptureHint, color: '#3b82f6' },
              { key: 'observation' as const, label: labels.observation, hint: labels.observationHint, color: '#22c55e' },
              { key: 'application' as const, label: labels.application, hint: labels.applicationHint, color: '#f59e0b' },
              { key: 'prayer' as const, label: labels.prayer, hint: labels.prayerHint, color: '#a855f7' },
            ].map(({ key, label, hint, color }) => (
              <div key={key}>
                <label className="text-xs font-bold mb-1 block" style={{ color }}>
                  {label}
                </label>
                <textarea
                  value={form[key]}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  placeholder={hint}
                  rows={3}
                  className="w-full px-3 py-2 text-sm rounded-lg border outline-none resize-y"
                  style={{ borderColor: color + '40', color: palette.text.primary, backgroundColor: palette.bg.primary }}
                />
              </div>
            ))}
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setIsCreating(false)}
                className="px-4 py-2 text-xs rounded-lg border transition"
                style={{ borderColor: palette.accent.primary, color: palette.text.primary }}
              >
                {labels.cancel}
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 text-xs font-medium rounded-lg transition"
                style={{ backgroundColor: palette.accent.primary, color: palette.bg.primary }}
              >
                {labels.save}
              </button>
            </div>
          </div>
        )}

        {/* Entry detail */}
        {viewEntry && !isCreating && (
          <div className="mb-6 p-4 rounded-lg border space-y-3" style={{ backgroundColor: palette.bg.secondary, borderColor: palette.accent.primary }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs" style={{ color: palette.text.primary, opacity: 0.6 }}>
                  <Calendar className="h-3 w-3 inline mr-1" />
                  {formatDate(viewEntry.date)}
                </p>
                {viewEntry.reference && (
                  <p className="text-sm font-semibold mt-1" style={{ color: palette.accent.primary }}>
                    {viewEntry.reference}
                  </p>
                )}
              </div>
              <button
                onClick={() => setSelectedEntry(null)}
                className="text-xs px-2 py-1 rounded" style={{ color: palette.text.primary, opacity: 0.6 }}
              >
                ✕
              </button>
            </div>
            {[
              { key: 'scripture', label: labels.scripture, color: '#3b82f6' },
              { key: 'observation', label: labels.observation, color: '#22c55e' },
              { key: 'application', label: labels.application, color: '#f59e0b' },
              { key: 'prayer', label: labels.prayer, color: '#a855f7' },
            ].map(({ key, label, color }) => {
              const value = viewEntry[key as keyof SOAPEntry];
              if (!value) return null;
              return (
                <div key={key} className="pl-3 border-l-2" style={{ borderColor: color }}>
                  <p className="text-[10px] font-bold mb-0.5" style={{ color }}>{label}</p>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: palette.text.primary }}>{value}</p>
                </div>
              );
            })}
          </div>
        )}

        {/* Entry list */}
        {entries.length === 0 && !isCreating ? (
          <div className="text-center py-16">
            <BookOpen className="h-16 w-16 mx-auto mb-4 opacity-10" style={{ color: palette.text.primary }} />
            <p className="text-sm" style={{ color: palette.text.primary, opacity: 0.6 }}>{labels.empty}</p>
          </div>
        ) : (
          <div className="space-y-2">
            {entries.map(entry => (
              <div
                key={entry.id}
                className={`rounded-lg border p-3 cursor-pointer transition ${selectedEntry === entry.id ? 'ring-2' : ''}`}
                style={{
                  backgroundColor: palette.bg.secondary,
                  borderColor: palette.accent.primary + '40',
                  '--tw-ring-color': palette.accent.primary,
                } as React.CSSProperties}
                onClick={() => setSelectedEntry(selectedEntry === entry.id ? null : entry.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs" style={{ color: palette.text.primary, opacity: 0.5 }}>
                        {formatDate(entry.date)}
                      </span>
                      {entry.reference && (
                        <span className="text-xs font-semibold" style={{ color: palette.accent.primary }}>
                          {entry.reference}
                        </span>
                      )}
                    </div>
                    <p className="text-sm truncate mt-1" style={{ color: palette.text.primary }}>
                      {entry.scripture.slice(0, 100)}{entry.scripture.length > 100 ? '...' : ''}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(labels.delete)) handleDelete(entry.id);
                    }}
                    className="p-1.5 rounded hover:bg-red-50 text-red-400 hover:text-red-600 transition ml-2"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
