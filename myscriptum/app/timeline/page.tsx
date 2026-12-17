'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Clock } from 'lucide-react';
import { useTheme, getColors } from '@/lib/contexts/ThemeContext';
import { useLanguage } from '@/lib/contexts/LanguageContext';

interface TimelineEvent {
  year: string;
  title: { es: string; en: string };
  description: { es: string; en: string };
  reference: string; // book/chapter for linking
  category: 'creation' | 'patriarchs' | 'exodus' | 'judges' | 'monarchy' | 'exile' | 'return' | 'gospels' | 'church';
}

const TIMELINE_EVENTS: TimelineEvent[] = [
  { year: '~4000 AC', title: { es: 'La Creación', en: 'The Creation' }, description: { es: 'Dios crea los cielos y la tierra en seis días', en: 'God creates the heavens and the earth in six days' }, reference: 'genesis/1', category: 'creation' },
  { year: '~4000 AC', title: { es: 'La Caída', en: 'The Fall' }, description: { es: 'Adán y Eva desobedecen a Dios', en: 'Adam and Eve disobey God' }, reference: 'genesis/3', category: 'creation' },
  { year: '~2348 AC', title: { es: 'El Diluvio', en: 'The Flood' }, description: { es: 'Noé y el arca - Dios juzga la maldad del mundo', en: 'Noah and the ark - God judges the wickedness of the world' }, reference: 'genesis/6', category: 'creation' },
  { year: '~2000 AC', title: { es: 'Llamado de Abraham', en: 'Call of Abraham' }, description: { es: 'Dios llama a Abram y le promete una gran nación', en: 'God calls Abram and promises him a great nation' }, reference: 'genesis/12', category: 'patriarchs' },
  { year: '~1900 AC', title: { es: 'Sacrificio de Isaac', en: 'Sacrifice of Isaac' }, description: { es: 'Abraham es probado con el sacrificio de su hijo', en: 'Abraham is tested with the sacrifice of his son' }, reference: 'genesis/22', category: 'patriarchs' },
  { year: '~1850 AC', title: { es: 'Jacob y Esaú', en: 'Jacob and Esau' }, description: { es: 'Jacob recibe la bendición y se convierte en Israel', en: 'Jacob receives the blessing and becomes Israel' }, reference: 'genesis/27', category: 'patriarchs' },
  { year: '~1700 AC', title: { es: 'José en Egipto', en: 'Joseph in Egypt' }, description: { es: 'José es vendido como esclavo pero llega a gobernar Egipto', en: 'Joseph is sold as a slave but rises to rule Egypt' }, reference: 'genesis/37', category: 'patriarchs' },
  { year: '~1446 AC', title: { es: 'El Éxodo', en: 'The Exodus' }, description: { es: 'Moisés saca a Israel de la esclavitud en Egipto', en: 'Moses leads Israel out of slavery in Egypt' }, reference: 'exodus/12', category: 'exodus' },
  { year: '~1446 AC', title: { es: 'Los Diez Mandamientos', en: 'The Ten Commandments' }, description: { es: 'Dios da la Ley a Moisés en el Monte Sinaí', en: 'God gives the Law to Moses at Mount Sinai' }, reference: 'exodus/20', category: 'exodus' },
  { year: '~1406 AC', title: { es: 'Conquista de Canaán', en: 'Conquest of Canaan' }, description: { es: 'Josué lidera a Israel a la Tierra Prometida', en: 'Joshua leads Israel into the Promised Land' }, reference: 'joshua/1', category: 'judges' },
  { year: '~1375-1050 AC', title: { es: 'Período de los Jueces', en: 'Period of the Judges' }, description: { es: 'Israel pasa por ciclos de pecado, opresión y liberación', en: 'Israel goes through cycles of sin, oppression, and deliverance' }, reference: 'judges/2', category: 'judges' },
  { year: '~1050 AC', title: { es: 'El Rey Saúl', en: 'King Saul' }, description: { es: 'Israel pide un rey; Saúl es ungido', en: 'Israel asks for a king; Saul is anointed' }, reference: '1-samuel/9', category: 'monarchy' },
  { year: '~1010 AC', title: { es: 'David, Rey de Israel', en: 'David, King of Israel' }, description: { es: 'David derrota a Goliat y se convierte en rey', en: 'David defeats Goliath and becomes king' }, reference: '1-samuel/17', category: 'monarchy' },
  { year: '~970 AC', title: { es: 'Salomón y el Templo', en: 'Solomon and the Temple' }, description: { es: 'Salomón construye el primer Templo en Jerusalén', en: 'Solomon builds the first Temple in Jerusalem' }, reference: '1-kings/6', category: 'monarchy' },
  { year: '930 AC', title: { es: 'División del Reino', en: 'Division of the Kingdom' }, description: { es: 'Israel se divide en reino del norte y del sur', en: 'Israel splits into northern and southern kingdoms' }, reference: '1-kings/12', category: 'monarchy' },
  { year: '722 AC', title: { es: 'Caída de Israel (Norte)', en: 'Fall of Israel (North)' }, description: { es: 'Asiria conquista el reino del norte', en: 'Assyria conquers the northern kingdom' }, reference: '2-kings/17', category: 'exile' },
  { year: '586 AC', title: { es: 'Exilio en Babilonia', en: 'Babylonian Exile' }, description: { es: 'Nabucodonosor destruye Jerusalén y el Templo', en: 'Nebuchadnezzar destroys Jerusalem and the Temple' }, reference: '2-kings/25', category: 'exile' },
  { year: '538 AC', title: { es: 'Regreso del Exilio', en: 'Return from Exile' }, description: { es: 'Ciro permite el regreso de los judíos', en: 'Cyrus allows the Jews to return' }, reference: 'ezra/1', category: 'return' },
  { year: '516 AC', title: { es: 'Segundo Templo', en: 'Second Temple' }, description: { es: 'Se reconstruye el Templo de Jerusalén', en: 'The Temple in Jerusalem is rebuilt' }, reference: 'ezra/6', category: 'return' },
  { year: '445 AC', title: { es: 'Nehemías reconstruye los muros', en: 'Nehemiah rebuilds the walls' }, description: { es: 'Las murallas de Jerusalén son restauradas', en: 'The walls of Jerusalem are restored' }, reference: 'nehemiah/2', category: 'return' },
  { year: '~5 AC', title: { es: 'Nacimiento de Jesús', en: 'Birth of Jesus' }, description: { es: 'El Mesías nace en Belén', en: 'The Messiah is born in Bethlehem' }, reference: 'luke/2', category: 'gospels' },
  { year: '~27 DC', title: { es: 'Bautismo de Jesús', en: 'Baptism of Jesus' }, description: { es: 'Juan bautiza a Jesús en el Jordán', en: 'John baptizes Jesus in the Jordan' }, reference: 'matthew/3', category: 'gospels' },
  { year: '~30 DC', title: { es: 'Crucifixión y Resurrección', en: 'Crucifixion and Resurrection' }, description: { es: 'Jesús muere por los pecados del mundo y resucita al tercer día', en: 'Jesus dies for the sins of the world and rises on the third day' }, reference: 'matthew/28', category: 'gospels' },
  { year: '~30 DC', title: { es: 'Pentecostés', en: 'Pentecost' }, description: { es: 'El Espíritu Santo desciende; nace la Iglesia', en: 'The Holy Spirit descends; the Church is born' }, reference: 'acts/2', category: 'church' },
  { year: '~49 DC', title: { es: 'Concilio de Jerusalén', en: 'Council of Jerusalem' }, description: { es: 'Los apóstoles deciden sobre los gentiles y la Ley', en: 'The apostles decide about Gentiles and the Law' }, reference: 'acts/15', category: 'church' },
  { year: '~67 DC', title: { es: 'Cartas de Pablo', en: 'Letters of Paul' }, description: { es: 'Pablo escribe sus epístolas a las iglesias', en: 'Paul writes his epistles to the churches' }, reference: 'romans/1', category: 'church' },
  { year: '~95 DC', title: { es: 'Apocalipsis', en: 'Revelation' }, description: { es: 'Juan recibe la visión del fin de los tiempos', en: 'John receives the vision of the end times' }, reference: 'revelation/1', category: 'church' },
];

const CATEGORY_COLORS: Record<string, string> = {
  creation: '#8b5cf6',
  patriarchs: '#f59e0b',
  exodus: '#ef4444',
  judges: '#f97316',
  monarchy: '#3b82f6',
  exile: '#6b7280',
  return: '#22c55e',
  gospels: '#ec4899',
  church: '#06b6d4',
};

const CATEGORY_LABELS: Record<string, { es: string; en: string }> = {
  creation: { es: 'Creación', en: 'Creation' },
  patriarchs: { es: 'Patriarcas', en: 'Patriarchs' },
  exodus: { es: 'Éxodo', en: 'Exodus' },
  judges: { es: 'Jueces', en: 'Judges' },
  monarchy: { es: 'Monarquía', en: 'Monarchy' },
  exile: { es: 'Exilio', en: 'Exile' },
  return: { es: 'Retorno', en: 'Return' },
  gospels: { es: 'Evangelios', en: 'Gospels' },
  church: { es: 'Iglesia', en: 'Church' },
};

export default function TimelinePage() {
  const { mode } = useTheme();
  const { language } = useLanguage();
  const palette = getColors(mode);
  const es = language === 'es';

  const [filter, setFilter] = useState<string | null>(null);

  const filtered = filter
    ? TIMELINE_EVENTS.filter(e => e.category === filter)
    : TIMELINE_EVENTS;

  return (
    <div className="min-h-screen" style={{ backgroundColor: palette.bg.primary }}>
      <header className="sticky top-0 z-50 border-b" style={{ backgroundColor: palette.bg.header, borderColor: palette.accent.primary }}>
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link href="/home" className="p-2 rounded-lg transition" style={{ color: palette.text.light }}>
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <Clock className="h-4 w-4" style={{ color: palette.text.light }} />
          <h1 className="text-sm font-bold" style={{ color: palette.text.light }}>
            {es ? 'Línea Cronológica Bíblica' : 'Biblical Timeline'}
          </h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-4">
        {/* Filters */}
        <div className="flex flex-wrap gap-1.5 mb-6">
          <button
            onClick={() => setFilter(null)}
            className="px-2 py-1 text-[10px] font-medium rounded-lg transition"
            style={{
              backgroundColor: filter === null ? palette.accent.primary : 'transparent',
              color: filter === null ? palette.bg.primary : palette.text.primary,
              border: `1px solid ${palette.accent.primary}`,
            }}
          >
            {es ? 'Todos' : 'All'}
          </button>
          {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setFilter(filter === key ? null : key)}
              className="px-2 py-1 text-[10px] font-medium rounded-lg transition"
              style={{
                backgroundColor: filter === key ? CATEGORY_COLORS[key] : 'transparent',
                color: filter === key ? '#fff' : CATEGORY_COLORS[key],
                border: `1px solid ${CATEGORY_COLORS[key]}`,
              }}
            >
              {label[language]}
            </button>
          ))}
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Vertical line */}
          <div
            className="absolute left-4 top-0 bottom-0 w-0.5"
            style={{ backgroundColor: palette.accent.primary + '30' }}
          />

          <div className="space-y-4">
            {filtered.map((event, idx) => {
              const color = CATEGORY_COLORS[event.category];
              return (
                <div key={idx} className="relative pl-10">
                  {/* Dot */}
                  <div
                    className="absolute left-2.5 top-3 h-3 w-3 rounded-full border-2"
                    style={{ backgroundColor: color, borderColor: palette.bg.primary }}
                  />
                  <Link
                    href={`/study/${event.reference}`}
                    className="block rounded-lg border p-3 transition hover:shadow-md"
                    style={{ backgroundColor: palette.bg.secondary, borderColor: palette.accent.primary + '30' }}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded" style={{ backgroundColor: color + '20', color }}>
                        {event.year}
                      </span>
                      <span className="text-[10px] px-1 py-0.5 rounded" style={{ backgroundColor: color + '10', color }}>
                        {CATEGORY_LABELS[event.category][language]}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold mb-0.5" style={{ color: palette.text.secondary }}>
                      {event.title[language]}
                    </h3>
                    <p className="text-xs leading-relaxed" style={{ color: palette.text.primary, opacity: 0.7 }}>
                      {event.description[language]}
                    </p>
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
