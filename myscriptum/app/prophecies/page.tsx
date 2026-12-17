'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ArrowRight, Filter } from 'lucide-react';
import { useTheme, getColors } from '@/lib/contexts/ThemeContext';
import { useLanguage } from '@/lib/contexts/LanguageContext';

interface Prophecy {
  id: number;
  category: 'messianic' | 'israel' | 'nations' | 'endtimes';
  title: { es: string; en: string };
  prophecyRef: string;
  prophecyText: { es: string; en: string };
  fulfillmentRef: string;
  fulfillmentText: { es: string; en: string };
}

const PROPHECIES: Prophecy[] = [
  {
    id: 1, category: 'messianic',
    title: { es: 'Nacido de una virgen', en: 'Born of a virgin' },
    prophecyRef: 'isaiah/7', prophecyText: { es: 'Isaías 7:14 — He aquí que la virgen concebirá', en: 'Isaiah 7:14 — Behold, a virgin shall conceive' },
    fulfillmentRef: 'matthew/1', fulfillmentText: { es: 'Mateo 1:22-23 — María concibió del Espíritu Santo', en: 'Matthew 1:22-23 — Mary conceived of the Holy Spirit' },
  },
  {
    id: 2, category: 'messianic',
    title: { es: 'Nacido en Belén', en: 'Born in Bethlehem' },
    prophecyRef: 'micah/5', prophecyText: { es: 'Miqueas 5:2 — De ti saldrá el que será Señor en Israel', en: 'Micah 5:2 — Out of you shall come the ruler of Israel' },
    fulfillmentRef: 'matthew/2', fulfillmentText: { es: 'Mateo 2:1 — Jesús nació en Belén de Judea', en: 'Matthew 2:1 — Jesus was born in Bethlehem of Judea' },
  },
  {
    id: 3, category: 'messianic',
    title: { es: 'Entrada triunfal en burro', en: 'Triumphal entry on a donkey' },
    prophecyRef: 'zechariah/9', prophecyText: { es: 'Zacarías 9:9 — Tu rey viene humilde, cabalgando sobre un asno', en: 'Zechariah 9:9 — Your king comes humble, riding on a donkey' },
    fulfillmentRef: 'matthew/21', fulfillmentText: { es: 'Mateo 21:1-11 — Jesús entra en Jerusalén sobre un burro', en: 'Matthew 21:1-11 — Jesus enters Jerusalem on a donkey' },
  },
  {
    id: 4, category: 'messianic',
    title: { es: 'Traicionado por 30 monedas', en: 'Betrayed for 30 pieces of silver' },
    prophecyRef: 'zechariah/11', prophecyText: { es: 'Zacarías 11:12 — Pesaron por mi salario treinta piezas de plata', en: 'Zechariah 11:12 — They weighed for my wages thirty pieces of silver' },
    fulfillmentRef: 'matthew/26', fulfillmentText: { es: 'Mateo 26:15 — Judas recibió treinta piezas de plata', en: 'Matthew 26:15 — Judas received thirty pieces of silver' },
  },
  {
    id: 5, category: 'messianic',
    title: { es: 'Siervo sufriente', en: 'Suffering servant' },
    prophecyRef: 'isaiah/53', prophecyText: { es: 'Isaías 53:5 — Herido fue por nuestras rebeliones', en: 'Isaiah 53:5 — He was wounded for our transgressions' },
    fulfillmentRef: 'matthew/27', fulfillmentText: { es: 'Mateo 27:26-50 — La crucifixión de Jesús', en: 'Matthew 27:26-50 — The crucifixion of Jesus' },
  },
  {
    id: 6, category: 'messianic',
    title: { es: 'Resurrección', en: 'Resurrection' },
    prophecyRef: 'psalms/16', prophecyText: { es: 'Salmo 16:10 — No dejarás mi alma en el Seol', en: 'Psalm 16:10 — You will not abandon my soul to Sheol' },
    fulfillmentRef: 'acts/2', fulfillmentText: { es: 'Hechos 2:31-32 — Jesús resucitó de los muertos', en: 'Acts 2:31-32 — Jesus was raised from the dead' },
  },
  {
    id: 7, category: 'messianic',
    title: { es: 'De la línea de David', en: 'From the line of David' },
    prophecyRef: 'jeremiah/23', prophecyText: { es: 'Jeremías 23:5 — Levantaré a David renuevo justo', en: 'Jeremiah 23:5 — I will raise unto David a righteous branch' },
    fulfillmentRef: 'matthew/1', fulfillmentText: { es: 'Mateo 1:1 — Genealogía de Jesús, hijo de David', en: 'Matthew 1:1 — Genealogy of Jesus, son of David' },
  },
  {
    id: 8, category: 'messianic',
    title: { es: 'Repartieron sus vestidos', en: 'Divided his garments' },
    prophecyRef: 'psalms/22', prophecyText: { es: 'Salmo 22:18 — Repartieron entre sí mis vestidos', en: 'Psalm 22:18 — They divided my garments among them' },
    fulfillmentRef: 'john/19', fulfillmentText: { es: 'Juan 19:23-24 — Los soldados echaron suertes', en: 'John 19:23-24 — The soldiers cast lots' },
  },
  {
    id: 9, category: 'israel',
    title: { es: 'Dispersión de Israel', en: 'Scattering of Israel' },
    prophecyRef: 'deuteronomy/28', prophecyText: { es: 'Deuteronomio 28:64 — Jehová te esparcirá por todos los pueblos', en: 'Deuteronomy 28:64 — The LORD will scatter you among all peoples' },
    fulfillmentRef: 'acts/8', fulfillmentText: { es: 'Cumplido con las diásporas de 722 AC y 70 DC', en: 'Fulfilled in the diasporas of 722 BC and 70 AD' },
  },
  {
    id: 10, category: 'israel',
    title: { es: 'Restauración de Israel', en: 'Restoration of Israel' },
    prophecyRef: 'ezekiel/37', prophecyText: { es: 'Ezequiel 37:21 — Yo los tomaré de entre las naciones', en: 'Ezekiel 37:21 — I will take them from among the nations' },
    fulfillmentRef: 'ezra/1', fulfillmentText: { es: 'Esdras 1:1-3 — Regreso del exilio babilónico', en: 'Ezra 1:1-3 — Return from Babylonian exile' },
  },
  {
    id: 11, category: 'nations',
    title: { es: 'Caída de Babilonia', en: 'Fall of Babylon' },
    prophecyRef: 'isaiah/13', prophecyText: { es: 'Isaías 13:19 — Babilonia será como Sodoma y Gomorra', en: 'Isaiah 13:19 — Babylon will be like Sodom and Gomorrah' },
    fulfillmentRef: 'daniel/5', fulfillmentText: { es: 'Daniel 5:30 — Babilonia cayó ante los medos y persas', en: 'Daniel 5:30 — Babylon fell to the Medes and Persians' },
  },
  {
    id: 12, category: 'endtimes',
    title: { es: 'Evangelio predicado a todas las naciones', en: 'Gospel preached to all nations' },
    prophecyRef: 'matthew/24', prophecyText: { es: 'Mateo 24:14 — Será predicado este evangelio en todo el mundo', en: 'Matthew 24:14 — This gospel will be preached in all the world' },
    fulfillmentRef: 'revelation/7', fulfillmentText: { es: 'En progreso — El evangelio se expande globalmente', en: 'In progress — The gospel expands globally' },
  },
];

const CATEGORY_CONFIG: Record<string, { es: string; en: string; color: string }> = {
  messianic: { es: 'Mesiánicas', en: 'Messianic', color: '#ec4899' },
  israel: { es: 'Israel', en: 'Israel', color: '#3b82f6' },
  nations: { es: 'Naciones', en: 'Nations', color: '#f59e0b' },
  endtimes: { es: 'Fin de los tiempos', en: 'End Times', color: '#8b5cf6' },
};

export default function PropheciesPage() {
  const { mode } = useTheme();
  const { language } = useLanguage();
  const palette = getColors(mode);
  const es = language === 'es';

  const [filter, setFilter] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const filtered = filter ? PROPHECIES.filter(p => p.category === filter) : PROPHECIES;

  return (
    <div className="min-h-screen" style={{ backgroundColor: palette.bg.primary }}>
      <header className="sticky top-0 z-50 border-b" style={{ backgroundColor: palette.bg.header, borderColor: palette.accent.primary }}>
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link href="/home" className="p-2 rounded-lg transition" style={{ color: palette.text.light }}>
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-sm font-bold" style={{ color: palette.text.light }}>
            {es ? 'Profecías y Cumplimientos' : 'Prophecies & Fulfillments'}
          </h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-4">
        {/* Filters */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          <button
            onClick={() => setFilter(null)}
            className="flex items-center gap-1 px-2 py-1 text-[10px] font-medium rounded-lg transition"
            style={{
              backgroundColor: !filter ? palette.accent.primary : 'transparent',
              color: !filter ? palette.bg.primary : palette.text.primary,
              border: `1px solid ${palette.accent.primary}`,
            }}
          >
            <Filter className="h-3 w-3" /> {es ? 'Todas' : 'All'} ({PROPHECIES.length})
          </button>
          {Object.entries(CATEGORY_CONFIG).map(([key, cfg]) => {
            const count = PROPHECIES.filter(p => p.category === key).length;
            return (
              <button
                key={key}
                onClick={() => setFilter(filter === key ? null : key)}
                className="px-2 py-1 text-[10px] font-medium rounded-lg transition"
                style={{
                  backgroundColor: filter === key ? cfg.color : 'transparent',
                  color: filter === key ? '#fff' : cfg.color,
                  border: `1px solid ${cfg.color}`,
                }}
              >
                {cfg[language]} ({count})
              </button>
            );
          })}
        </div>

        {/* Prophecy cards */}
        <div className="space-y-3">
          {filtered.map(prophecy => {
            const cfg = CATEGORY_CONFIG[prophecy.category];
            const isExpanded = expandedId === prophecy.id;
            return (
              <div
                key={prophecy.id}
                className="rounded-lg border overflow-hidden transition cursor-pointer"
                style={{ backgroundColor: palette.bg.secondary, borderColor: palette.accent.primary + '30' }}
                onClick={() => setExpandedId(isExpanded ? null : prophecy.id)}
              >
                <div className="p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] px-1.5 py-0.5 rounded font-medium" style={{ backgroundColor: cfg.color + '20', color: cfg.color }}>
                      {cfg[language]}
                    </span>
                    <h3 className="text-sm font-bold" style={{ color: palette.text.secondary }}>
                      {prophecy.title[language]}
                    </h3>
                  </div>

                  {/* Compact view */}
                  {!isExpanded && (
                    <div className="flex items-center gap-2 text-xs mt-2" style={{ color: palette.text.primary, opacity: 0.7 }}>
                      <span>{prophecy.prophecyText[language].split('—')[0]}</span>
                      <ArrowRight className="h-3 w-3 flex-shrink-0" style={{ color: cfg.color }} />
                      <span>{prophecy.fulfillmentText[language].split('—')[0]}</span>
                    </div>
                  )}

                  {/* Expanded view */}
                  {isExpanded && (
                    <div className="mt-3 space-y-3">
                      <Link
                        href={`/study/${prophecy.prophecyRef}`}
                        onClick={e => e.stopPropagation()}
                        className="block p-3 rounded-lg border-l-3 transition hover:shadow-sm"
                        style={{ backgroundColor: palette.bg.primary, borderLeftColor: '#ef4444', borderLeftWidth: '3px' }}
                      >
                        <p className="text-[10px] font-bold mb-1" style={{ color: '#ef4444' }}>
                          {es ? '📜 PROFECÍA' : '📜 PROPHECY'}
                        </p>
                        <p className="text-sm leading-relaxed" style={{ color: palette.text.primary }}>
                          {prophecy.prophecyText[language]}
                        </p>
                      </Link>

                      <div className="flex justify-center">
                        <ArrowRight className="h-4 w-4" style={{ color: cfg.color }} />
                      </div>

                      <Link
                        href={`/study/${prophecy.fulfillmentRef}`}
                        onClick={e => e.stopPropagation()}
                        className="block p-3 rounded-lg border-l-3 transition hover:shadow-sm"
                        style={{ backgroundColor: palette.bg.primary, borderLeftColor: '#22c55e', borderLeftWidth: '3px' }}
                      >
                        <p className="text-[10px] font-bold mb-1" style={{ color: '#22c55e' }}>
                          {es ? '✅ CUMPLIMIENTO' : '✅ FULFILLMENT'}
                        </p>
                        <p className="text-sm leading-relaxed" style={{ color: palette.text.primary }}>
                          {prophecy.fulfillmentText[language]}
                        </p>
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
