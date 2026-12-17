'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Search, BookOpen } from 'lucide-react';
import { useTheme, getColors } from '@/lib/contexts/ThemeContext';
import { useLanguage } from '@/lib/contexts/LanguageContext';

interface DictionaryEntry {
  term: { es: string; en: string };
  hebrew?: string;
  greek?: string;
  definition: { es: string; en: string };
  references: string[];
  category: 'person' | 'place' | 'concept' | 'object';
}

const DICTIONARY: DictionaryEntry[] = [
  { term: { es: 'Arca del Pacto', en: 'Ark of the Covenant' }, hebrew: 'אֲרוֹן הַבְּרִית', definition: { es: 'Cofre sagrado que contenía las tablas de la Ley, la vara de Aarón y el maná. Representaba la presencia de Dios entre su pueblo.', en: 'Sacred chest containing the tablets of the Law, Aaron\'s rod and manna. Represented God\'s presence among His people.' }, references: ['exodus/25', 'joshua/3', '1-samuel/4'], category: 'object' },
  { term: { es: 'Bautismo', en: 'Baptism' }, greek: 'βάπτισμα', definition: { es: 'Inmersión en agua como señal del arrepentimiento y la identificación con la muerte y resurrección de Cristo.', en: 'Immersion in water as a sign of repentance and identification with the death and resurrection of Christ.' }, references: ['matthew/3', 'acts/2', 'romans/6'], category: 'concept' },
  { term: { es: 'Calvario', en: 'Calvary' }, hebrew: 'גֻּלְגֹּלֶת', greek: 'Γολγοθά', definition: { es: 'El lugar fuera de Jerusalén donde Jesús fue crucificado. También llamado Gólgota (lugar de la calavera).', en: 'The place outside Jerusalem where Jesus was crucified. Also called Golgotha (place of the skull).' }, references: ['matthew/27', 'john/19', 'luke/23'], category: 'place' },
  { term: { es: 'David', en: 'David' }, hebrew: 'דָּוִד', definition: { es: 'Segundo rey de Israel, pastor de Belén que derrotó a Goliat. Autor de muchos Salmos. Dios hizo con él un pacto eterno.', en: 'Second king of Israel, shepherd from Bethlehem who defeated Goliath. Author of many Psalms. God made an eternal covenant with him.' }, references: ['1-samuel/16', '2-samuel/7', 'psalms/23'], category: 'person' },
  { term: { es: 'Éxodo', en: 'Exodus' }, hebrew: 'יְצִיאַת מִצְרַיִם', definition: { es: 'La liberación de Israel de la esclavitud en Egipto bajo el liderazgo de Moisés, incluyendo las 10 plagas y el cruce del Mar Rojo.', en: 'The liberation of Israel from slavery in Egypt under Moses\' leadership, including the 10 plagues and crossing the Red Sea.' }, references: ['exodus/1', 'exodus/12', 'exodus/14'], category: 'concept' },
  { term: { es: 'Fe', en: 'Faith' }, hebrew: 'אֱמוּנָה', greek: 'πίστις', definition: { es: 'Confianza firme en Dios y en sus promesas. Hebreos 11:1 la define como "la certeza de lo que se espera, la convicción de lo que no se ve".', en: 'Firm trust in God and His promises. Hebrews 11:1 defines it as "the substance of things hoped for, the evidence of things not seen".' }, references: ['hebrews/11', 'romans/1', 'genesis/15'], category: 'concept' },
  { term: { es: 'Getsemaní', en: 'Gethsemane' }, hebrew: 'גַּת שְׁמָנֵי', definition: { es: 'Jardín al pie del Monte de los Olivos donde Jesús oró intensamente antes de su arresto.', en: 'Garden at the foot of the Mount of Olives where Jesus prayed intensely before His arrest.' }, references: ['matthew/26', 'mark/14', 'luke/22'], category: 'place' },
  { term: { es: 'Hesed (Gracia)', en: 'Hesed (Loving-kindness)' }, hebrew: 'חֶסֶד', definition: { es: 'Amor leal e inagotable de Dios hacia su pueblo. Va más allá del simple amor; implica fidelidad al pacto y misericordia activa.', en: 'God\'s loyal and unfailing love toward His people. Goes beyond simple love; implies covenant faithfulness and active mercy.' }, references: ['psalms/136', 'hosea/2', 'ruth/1'], category: 'concept' },
  { term: { es: 'Jerusalén', en: 'Jerusalem' }, hebrew: 'יְרוּשָׁלַיִם', definition: { es: 'Ciudad santa, capital de Israel, donde se ubicaron el Templo de Salomón y el segundo Templo. Centro de la adoración a Dios.', en: 'Holy city, capital of Israel, where Solomon\'s Temple and the second Temple were located. Center of worship to God.' }, references: ['2-samuel/5', '1-kings/6', 'revelation/21'], category: 'place' },
  { term: { es: 'Logos', en: 'Logos (Word)' }, greek: 'λόγος', definition: { es: 'El Verbo divino. En Juan 1:1, se refiere a Jesucristo como la Palabra eterna de Dios que se hizo carne.', en: 'The divine Word. In John 1:1, refers to Jesus Christ as the eternal Word of God who became flesh.' }, references: ['john/1', 'revelation/19', 'hebrews/4'], category: 'concept' },
  { term: { es: 'Moisés', en: 'Moses' }, hebrew: 'מֹשֶׁה', definition: { es: 'Libertador de Israel, profeta y legislador. Recibió la Ley en el Sinaí. Mediador entre Dios y su pueblo durante 40 años en el desierto.', en: 'Deliverer of Israel, prophet and lawgiver. Received the Law at Sinai. Mediator between God and His people for 40 years in the wilderness.' }, references: ['exodus/3', 'exodus/20', 'deuteronomy/34'], category: 'person' },
  { term: { es: 'Pablo', en: 'Paul' }, hebrew: 'שָׁאוּל', greek: 'Παῦλος', definition: { es: 'Apóstol a los gentiles. Antes llamado Saulo, perseguidor de la iglesia convertido camino a Damasco. Escribió 13 epístolas del NT.', en: 'Apostle to the Gentiles. Formerly Saul, a persecutor of the church converted on the road to Damascus. Wrote 13 NT epistles.' }, references: ['acts/9', 'romans/1', 'galatians/1'], category: 'person' },
  { term: { es: 'Propiciatorio', en: 'Mercy Seat' }, hebrew: 'כַּפֹּרֶת', greek: 'ἱλαστήριον', definition: { es: 'La cubierta de oro del Arca del Pacto donde se rociaba la sangre en el Día de la Expiación. Lugar de encuentro entre Dios y el sumo sacerdote.', en: 'The golden cover of the Ark of the Covenant where blood was sprinkled on the Day of Atonement. Meeting place between God and the high priest.' }, references: ['exodus/25', 'leviticus/16', 'hebrews/9'], category: 'object' },
  { term: { es: 'Shalom', en: 'Shalom (Peace)' }, hebrew: 'שָׁלוֹם', definition: { es: 'Paz integral que incluye bienestar, integridad, prosperidad y armonía. Más que ausencia de conflicto, es plenitud de vida.', en: 'Integral peace including well-being, wholeness, prosperity and harmony. More than absence of conflict, it is fullness of life.' }, references: ['numbers/6', 'isaiah/26', 'john/14'], category: 'concept' },
  { term: { es: 'Tabernáculo', en: 'Tabernacle' }, hebrew: 'מִשְׁכָּן', definition: { es: 'Tienda sagrada portátil donde Dios habitaba entre su pueblo durante la travesía del desierto. Prefiguración del templo y de Cristo.', en: 'Portable sacred tent where God dwelt among His people during the desert journey. Foreshadowing of the temple and of Christ.' }, references: ['exodus/26', 'exodus/40', 'hebrews/9'], category: 'object' },
];

const CATEGORY_CONFIG: Record<string, { es: string; en: string; color: string }> = {
  person: { es: 'Persona', en: 'Person', color: '#3b82f6' },
  place: { es: 'Lugar', en: 'Place', color: '#22c55e' },
  concept: { es: 'Concepto', en: 'Concept', color: '#f59e0b' },
  object: { es: 'Objeto', en: 'Object', color: '#8b5cf6' },
};

export default function DictionaryPage() {
  const { mode } = useTheme();
  const { language } = useLanguage();
  const palette = getColors(mode);
  const es = language === 'es';

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<string | null>(null);
  const [expandedTerm, setExpandedTerm] = useState<string | null>(null);

  const filtered = DICTIONARY.filter(entry => {
    if (filter && entry.category !== filter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return entry.term.es.toLowerCase().includes(q) ||
             entry.term.en.toLowerCase().includes(q) ||
             (entry.hebrew && entry.hebrew.includes(q)) ||
             (entry.greek && entry.greek.includes(q));
    }
    return true;
  });

  return (
    <div className="min-h-screen" style={{ backgroundColor: palette.bg.primary }}>
      <header className="sticky top-0 z-50 border-b" style={{ backgroundColor: palette.bg.header, borderColor: palette.accent.primary }}>
        <div className="max-w-3xl mx-auto px-4 py-3">
          <div className="flex items-center gap-3">
            <Link href="/home" className="p-2 rounded-lg transition" style={{ color: palette.text.light }}>
              <ChevronLeft className="h-5 w-5" />
            </Link>
            <h1 className="text-sm font-bold" style={{ color: palette.text.light }}>
              {es ? 'Diccionario Bíblico' : 'Bible Dictionary'}
            </h1>
          </div>
          <div className="mt-2 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 opacity-50" style={{ color: palette.text.light }} />
            <input
              type="search"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={es ? 'Buscar término...' : 'Search term...'}
              className="w-full pl-10 pr-4 py-2 rounded-lg text-sm outline-none"
              style={{ backgroundColor: palette.bg.primary + '40', color: palette.text.light, border: `1px solid ${palette.accent.primary}50` }}
            />
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-4">
        {/* Category filters */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          <button
            onClick={() => setFilter(null)}
            className="px-2 py-1 text-[10px] font-medium rounded-lg transition"
            style={{
              backgroundColor: !filter ? palette.accent.primary : 'transparent',
              color: !filter ? palette.bg.primary : palette.text.primary,
              border: `1px solid ${palette.accent.primary}`,
            }}
          >
            {es ? 'Todos' : 'All'} ({DICTIONARY.length})
          </button>
          {Object.entries(CATEGORY_CONFIG).map(([key, cfg]) => (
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
              {cfg[language]}
            </button>
          ))}
        </div>

        {/* Dictionary entries */}
        <div className="space-y-2">
          {filtered.map(entry => {
            const termKey = entry.term.en;
            const isExpanded = expandedTerm === termKey;
            const cfg = CATEGORY_CONFIG[entry.category];
            return (
              <div
                key={termKey}
                className="rounded-lg border overflow-hidden transition cursor-pointer"
                style={{ backgroundColor: palette.bg.secondary, borderColor: palette.accent.primary + '30' }}
                onClick={() => setExpandedTerm(isExpanded ? null : termKey)}
              >
                <div className="p-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] px-1.5 py-0.5 rounded" style={{ backgroundColor: cfg.color + '20', color: cfg.color }}>
                      {cfg[language]}
                    </span>
                    <h3 className="text-sm font-bold" style={{ color: palette.text.secondary }}>
                      {entry.term[language]}
                    </h3>
                    {entry.hebrew && (
                      <span className="text-sm font-serif" style={{ color: palette.text.primary, opacity: 0.5 }} dir="rtl">
                        {entry.hebrew}
                      </span>
                    )}
                    {entry.greek && (
                      <span className="text-sm" style={{ color: palette.text.primary, opacity: 0.5 }}>
                        {entry.greek}
                      </span>
                    )}
                  </div>

                  {!isExpanded && (
                    <p className="text-xs mt-1 line-clamp-2" style={{ color: palette.text.primary, opacity: 0.7 }}>
                      {entry.definition[language]}
                    </p>
                  )}

                  {isExpanded && (
                    <div className="mt-3 space-y-3">
                      <p className="text-sm leading-relaxed" style={{ color: palette.text.primary }}>
                        {entry.definition[language]}
                      </p>
                      
                      {(entry.hebrew || entry.greek) && (
                        <div className="flex gap-3">
                          {entry.hebrew && (
                            <div className="px-3 py-2 rounded-lg" style={{ backgroundColor: palette.bg.primary }}>
                              <p className="text-[10px] font-bold" style={{ color: palette.accent.primary }}>
                                {es ? 'Hebreo' : 'Hebrew'}
                              </p>
                              <p className="text-lg font-serif" dir="rtl" style={{ color: palette.text.secondary }}>{entry.hebrew}</p>
                            </div>
                          )}
                          {entry.greek && (
                            <div className="px-3 py-2 rounded-lg" style={{ backgroundColor: palette.bg.primary }}>
                              <p className="text-[10px] font-bold" style={{ color: palette.accent.secondary }}>
                                {es ? 'Griego' : 'Greek'}
                              </p>
                              <p className="text-lg" style={{ color: palette.text.secondary }}>{entry.greek}</p>
                            </div>
                          )}
                        </div>
                      )}

                      <div>
                        <p className="text-[10px] font-bold mb-1" style={{ color: palette.accent.primary }}>
                          {es ? 'Referencias' : 'References'}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {entry.references.map(ref => (
                            <Link
                              key={ref}
                              href={`/study/${ref}`}
                              onClick={e => e.stopPropagation()}
                              className="flex items-center gap-1 px-2 py-1 text-xs rounded-lg transition hover:shadow-sm"
                              style={{ backgroundColor: palette.bg.primary, color: palette.accent.primary, border: `1px solid ${palette.accent.primary}30` }}
                            >
                              <BookOpen className="h-3 w-3" />
                              {ref.replace('/', ' ')}
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-20" style={{ color: palette.text.primary }} />
            <p className="text-sm" style={{ color: palette.text.primary, opacity: 0.6 }}>
              {es ? 'No se encontraron términos' : 'No terms found'}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
