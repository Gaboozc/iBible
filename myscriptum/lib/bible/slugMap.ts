export type CanonicalBookSlug =
  | 'genesis'
  | 'exodo'
  | 'levitico'
  | 'numeros'
  | 'deuteronomio'
  | 'josue'
  | 'jueces'
  | 'rut'
  | '1-samuel'
  | '2-samuel'
  | '1-kings'
  | '2-kings'
  | '1-chronicles'
  | '2-chronicles'
  | 'ezra'
  | 'nehemiah'
  | 'esther'
  | 'job'
  | 'salmos'
  | 'proverbios'
  | 'eclesiastes'
  | 'cantares'
  | 'isaias'
  | 'jeremias'
  | 'lamentaciones'
  | 'ezequiel'
  | 'daniel'
  | 'hosea'
  | 'joel'
  | 'amos'
  | 'obadiah'
  | 'jonas'
  | 'micah'
  | 'nahum'
  | 'habakkuk'
  | 'zephaniah'
  | 'haggai'
  | 'zechariah'
  | 'malachi'
  | 'mateo'
  | 'marcos'
  | 'lucas'
  | 'juan'
  | 'hechos'
  | 'romanos'
  | '1-corinthians'
  | '2-corinthians'
  | 'galatians'
  | 'ephesians'
  | 'philippians'
  | 'colossians'
  | '1-thessalonians'
  | '2-thessalonians'
  | '1-timothy'
  | '2-timothy'
  | 'titus'
  | 'philemon'
  | 'hebrews'
  | 'james'
  | '1-peter'
  | '2-peter'
  | '1-john'
  | '2-john'
  | '3-john'
  | 'jude'
  | 'revelation';

type SlugEntry = {
  canonical: CanonicalBookSlug;
  es: string;
  en: string;
  aliases?: string[];
};

const SLUG_ENTRIES: SlugEntry[] = [
  { canonical: 'genesis', es: 'genesis', en: 'genesis' },
  { canonical: 'exodo', es: 'exodo', en: 'exodus' },
  { canonical: 'levitico', es: 'levitico', en: 'leviticus' },
  { canonical: 'numeros', es: 'numeros', en: 'numbers' },
  { canonical: 'deuteronomio', es: 'deuteronomio', en: 'deuteronomy' },
  { canonical: 'josue', es: 'josue', en: 'joshua' },
  { canonical: 'jueces', es: 'jueces', en: 'judges' },
  { canonical: 'rut', es: 'rut', en: 'ruth' },
  { canonical: '1-samuel', es: '1-samuel', en: '1-samuel', aliases: ['first-samuel'] },
  { canonical: '2-samuel', es: '2-samuel', en: '2-samuel', aliases: ['second-samuel'] },
  { canonical: '1-kings', es: '1-reyes', en: '1-kings', aliases: ['first-kings'] },
  { canonical: '2-kings', es: '2-reyes', en: '2-kings', aliases: ['second-kings'] },
  { canonical: '1-chronicles', es: '1-cronicas', en: '1-chronicles', aliases: ['first-chronicles'] },
  { canonical: '2-chronicles', es: '2-cronicas', en: '2-chronicles', aliases: ['second-chronicles'] },
  { canonical: 'ezra', es: 'esdras', en: 'ezra' },
  { canonical: 'nehemiah', es: 'nehemias', en: 'nehemiah' },
  { canonical: 'esther', es: 'ester', en: 'esther' },
  { canonical: 'job', es: 'job', en: 'job' },
  { canonical: 'salmos', es: 'salmos', en: 'psalms' },
  { canonical: 'proverbios', es: 'proverbios', en: 'proverbs' },
  { canonical: 'eclesiastes', es: 'eclesiastes', en: 'ecclesiastes' },
  { canonical: 'cantares', es: 'cantares', en: 'song-of-songs', aliases: ['song-of-solomon'] },
  { canonical: 'isaias', es: 'isaias', en: 'isaiah' },
  { canonical: 'jeremias', es: 'jeremias', en: 'jeremiah' },
  { canonical: 'lamentaciones', es: 'lamentaciones', en: 'lamentations' },
  { canonical: 'ezequiel', es: 'ezequiel', en: 'ezekiel' },
  { canonical: 'daniel', es: 'daniel', en: 'daniel' },
  { canonical: 'hosea', es: 'oseas', en: 'hosea' },
  { canonical: 'joel', es: 'joel', en: 'joel' },
  { canonical: 'amos', es: 'amos', en: 'amos' },
  { canonical: 'obadiah', es: 'abdias', en: 'obadiah' },
  { canonical: 'jonas', es: 'jonas', en: 'jonah' },
  { canonical: 'micah', es: 'miqueas', en: 'micah' },
  { canonical: 'nahum', es: 'nahum', en: 'nahum' },
  { canonical: 'habakkuk', es: 'habacuc', en: 'habakkuk' },
  { canonical: 'zephaniah', es: 'sofonias', en: 'zephaniah' },
  { canonical: 'haggai', es: 'hageo', en: 'haggai' },
  { canonical: 'zechariah', es: 'zacarias', en: 'zechariah' },
  { canonical: 'malachi', es: 'malaquias', en: 'malachi' },
  { canonical: 'mateo', es: 'mateo', en: 'matthew' },
  { canonical: 'marcos', es: 'marcos', en: 'mark' },
  { canonical: 'lucas', es: 'lucas', en: 'luke' },
  { canonical: 'juan', es: 'juan', en: 'john' },
  { canonical: 'hechos', es: 'hechos', en: 'acts' },
  { canonical: 'romanos', es: 'romanos', en: 'romans' },
  { canonical: '1-corinthians', es: '1-corintios', en: '1-corinthians', aliases: ['first-corinthians'] },
  { canonical: '2-corinthians', es: '2-corintios', en: '2-corinthians', aliases: ['second-corinthians'] },
  { canonical: 'galatians', es: 'galatas', en: 'galatians' },
  { canonical: 'ephesians', es: 'efesios', en: 'ephesians' },
  { canonical: 'philippians', es: 'filipenses', en: 'philippians' },
  { canonical: 'colossians', es: 'colosenses', en: 'colossians' },
  { canonical: '1-thessalonians', es: '1-tesalonicenses', en: '1-thessalonians', aliases: ['first-thessalonians'] },
  { canonical: '2-thessalonians', es: '2-tesalonicenses', en: '2-thessalonians', aliases: ['second-thessalonians'] },
  { canonical: '1-timothy', es: '1-timoteo', en: '1-timothy', aliases: ['first-timothy'] },
  { canonical: '2-timothy', es: '2-timoteo', en: '2-timothy', aliases: ['second-timothy'] },
  { canonical: 'titus', es: 'tito', en: 'titus' },
  { canonical: 'philemon', es: 'filemon', en: 'philemon' },
  { canonical: 'hebrews', es: 'hebreos', en: 'hebrews' },
  { canonical: 'james', es: 'santiago', en: 'james' },
  { canonical: '1-peter', es: '1-pedro', en: '1-peter', aliases: ['first-peter'] },
  { canonical: '2-peter', es: '2-pedro', en: '2-peter', aliases: ['second-peter'] },
  { canonical: '1-john', es: '1-juan', en: '1-john', aliases: ['first-john'] },
  { canonical: '2-john', es: '2-juan', en: '2-john', aliases: ['second-john'] },
  { canonical: '3-john', es: '3-juan', en: '3-john', aliases: ['third-john'] },
  { canonical: 'jude', es: 'judas', en: 'jude' },
  { canonical: 'revelation', es: 'apocalipsis', en: 'revelation' },
];

const normalize = (value: string) => {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\./g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^first-/, '1-')
    .replace(/^second-/, '2-')
    .replace(/^third-/, '3-')
    .replace(/^i-/, '1-')
    .replace(/^ii-/, '2-')
    .replace(/^iii-/, '3-');
};

const aliasToCanonical = new Map<string, CanonicalBookSlug>();

for (const entry of SLUG_ENTRIES) {
  const aliases = [entry.canonical, entry.es, entry.en, ...(entry.aliases ?? [])];
  for (const alias of aliases) {
    aliasToCanonical.set(normalize(alias), entry.canonical);
  }
}

const canonicalToSpanish = new Map<CanonicalBookSlug, string>();
const canonicalToEnglish = new Map<CanonicalBookSlug, string>();

for (const entry of SLUG_ENTRIES) {
  canonicalToSpanish.set(entry.canonical, entry.es);
  canonicalToEnglish.set(entry.canonical, entry.en);
}

export const CANONICAL_BOOK_SLUGS = SLUG_ENTRIES.map((entry) => entry.canonical);

export function toCanonicalSlug(slug: string): CanonicalBookSlug {
  const normalized = normalize(slug);
  return aliasToCanonical.get(normalized) ?? (normalized as CanonicalBookSlug);
}

export function toSpanishSlug(slug: string): string {
  const canonical = toCanonicalSlug(slug);
  return canonicalToSpanish.get(canonical) ?? canonical;
}

export function toEnglishSlug(slug: string): string {
  const canonical = toCanonicalSlug(slug);
  return canonicalToEnglish.get(canonical) ?? canonical;
}

export function isKnownBookSlug(slug: string): boolean {
  return aliasToCanonical.has(normalize(slug));
}
