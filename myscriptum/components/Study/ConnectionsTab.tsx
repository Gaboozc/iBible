'use client';

import { Link2, History, BookOpen, Zap, BookMarked } from 'lucide-react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useLanguage } from '@/lib/contexts/LanguageContext';
import { toCanonicalSlug } from '@/lib/bible/slugMap';

const NetworkVisualization = dynamic(
  () => import('./NetworkVisualization').then((m) => ({ default: m.NetworkVisualization })),
  { ssr: false, loading: () => <div className="h-48 rounded-lg bg-slate-200 animate-pulse" aria-label="Cargando red de conexiones" /> }
);

interface Connection {
  type: ConnectionType | string;
  reference: string;
  title: string;
  description: string;
}

interface ConnectionsTabProps {
  connections?: Connection[];
  currentChapter?: string;
}

type ConnectionType = 'historical' | 'thematic' | 'prophetic' | 'typological' | 'lexical';

const connectionTypeConfig: Record<ConnectionType, { icon: React.ComponentType<{ className?: string }>; color: string; label: string }> = {
  historical: { icon: History, color: 'bg-blue-100 text-blue-700 border-blue-300', label: 'Histórica' },
  thematic: { icon: BookOpen, color: 'bg-purple-100 text-purple-700 border-purple-300', label: 'Temática' },
  prophetic: { icon: BookMarked, color: 'bg-red-100 text-red-700 border-red-300', label: 'Profética' },
  typological: { icon: Zap, color: 'bg-amber-100 text-amber-700 border-amber-300', label: 'Tipológica' },
  lexical: { icon: Link2, color: 'bg-green-100 text-green-700 border-green-300', label: 'Léxica' },
};

const resolveStudyHrefFromReference = (reference: string): string | null => {
  const match = reference.match(/^([1-3]?\s?[A-Za-zÁÉÍÓÚÜÑáéíóúüñ.-]+(?:\s+[A-Za-zÁÉÍÓÚÜÑáéíóúüñ.-]+)*)\s+(\d+)(?::\d+)?/);
  if (!match) return null;

  const rawBook = match[1].trim().replace(/\./g, '').replace(/\s+/g, '-');
  const chapter = Number(match[2]);
  if (Number.isNaN(chapter)) return null;

  const slug = toCanonicalSlug(rawBook);
  return `/study/${slug}/${chapter}`;
};

export function ConnectionsTab({ connections = [], currentChapter = 'Capítulo' }: ConnectionsTabProps) {
  const { language } = useLanguage();

  if (!connections || connections.length === 0) {
    return (
      <div className="py-12 text-center text-slate-600 flex flex-col items-center gap-3">
        <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center">
          <Link2 className="h-6 w-6 text-slate-600" />
        </div>
        <p className="text-lg font-semibold">
          {language === 'es' ? 'Conexiones no disponibles' : 'Connections are not available'}
        </p>
        <p className="text-sm mt-1">
          {language === 'es'
            ? 'Todavía no hay conexiones cargadas para este capítulo.'
            : 'No connections have been loaded for this chapter yet.'}
        </p>
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="mt-2 inline-flex items-center rounded-lg px-4 py-2 text-sm font-medium bg-slate-900 text-white hover:bg-slate-800 transition-colors"
        >
          {language === 'es' ? 'Explorar capítulo' : 'Explore chapter'}
        </button>
      </div>
    );
  }
  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 sm:p-4">
        <p className="text-xs sm:text-sm text-slate-700">
          <span className="font-semibold text-slate-900">Conexiones Bíblicas:</span> La Biblia es un libro 
          interconectado. Aquí encontramos textos relacionados que enriquecen la comprensión de este capítulo.
        </p>
      </div>

      {/* Conexiones agrupadas por tipo */}
      <div className="space-y-4 sm:space-y-6">
        {Object.entries(connectionTypeConfig).map(([type, config]) => {
          const Icon = config.icon;
          const filteredConnections = connections.filter((c) => c.type === type);

          if (filteredConnections.length === 0) return null;

          return (
            <div key={type}>
              <div className="flex items-center gap-2 mb-3">
                <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                <h3 className="text-base sm:text-lg font-semibold text-slate-900">
                  Conexiones {config.label}
                </h3>
                <span className="ml-auto px-2 py-1 bg-slate-200 text-slate-700 rounded-full text-[10px] sm:text-xs font-medium">
                  {filteredConnections.length}
                </span>
              </div>

              <div className="grid gap-3">
                {filteredConnections.map((conn, idx) => {
                  const resolvedHref = resolveStudyHrefFromReference(conn.reference);
                  return (
                  <div
                    key={idx}
                    className={`border-2 rounded-lg p-3 sm:p-4 space-y-2 ${config.color}`}
                  >
                    <div className="flex items-start justify-between">
                      <h4 className="font-semibold text-xs sm:text-sm">{conn.title}</h4>
                      <div className="flex items-center gap-2">
                        <code className="text-[10px] sm:text-xs px-2 py-1 bg-white/50 rounded font-mono">
                          {conn.reference}
                        </code>
                        {resolvedHref && (
                          <Link
                            href={resolvedHref}
                            className="text-xs px-2 py-1 rounded bg-white/70 hover:bg-white text-slate-700"
                            aria-label={language === 'es' ? 'Ir al capítulo relacionado' : 'Go to related chapter'}
                          >
                            →
                          </Link>
                        )}
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed">{conn.description}</p>
                  </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Mapa conceptual */}
      <div className="bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-300 rounded-lg p-4 sm:p-6 space-y-4">
        <h3 className="text-base sm:text-lg font-semibold text-slate-900">Red de Conexiones</h3>
        <NetworkVisualization connections={connections} currentChapter={currentChapter} />
      </div>
    </div>
  );
}
