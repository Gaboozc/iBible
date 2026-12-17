#!/usr/bin/env node
/**
 * Parse KJV USFM files into JSON with Strong's numbers preserved.
 * 
 * Input:  KJV/*.usfm (USFM with \w word|strong="H1234"\w* markers)
 * Output: public/data/bible/kjv-strongs/[book-slug]/[chapter].json
 * 
 * Each verse has both plain text AND a words array with Strong's references.
 */

const fs = require('fs');
const path = require('path');

const KJV_DIR = path.join(__dirname, '..', '..', 'KJV');
const OUTPUT_DIR = path.join(__dirname, '..', 'public', 'data', 'bible', 'kjv-strongs');

// USFM filename → English slug mapping
const FILE_TO_SLUG = {
  '02-GENeng-kjv2006': 'genesis',
  '03-EXOeng-kjv2006': 'exodus',
  '04-LEVeng-kjv2006': 'leviticus',
  '05-NUMeng-kjv2006': 'numbers',
  '06-DEUeng-kjv2006': 'deuteronomy',
  '07-JOSeng-kjv2006': 'joshua',
  '08-JDGeng-kjv2006': 'judges',
  '09-RUTeng-kjv2006': 'ruth',
  '10-1SAeng-kjv2006': '1-samuel',
  '11-2SAeng-kjv2006': '2-samuel',
  '12-1KIeng-kjv2006': '1-kings',
  '13-2KIeng-kjv2006': '2-kings',
  '14-1CHeng-kjv2006': '1-chronicles',
  '15-2CHeng-kjv2006': '2-chronicles',
  '16-EZReng-kjv2006': 'ezra',
  '17-NEHeng-kjv2006': 'nehemiah',
  '18-ESTeng-kjv2006': 'esther',
  '19-JOBeng-kjv2006': 'job',
  '20-PSAeng-kjv2006': 'psalms',
  '21-PROeng-kjv2006': 'proverbs',
  '22-ECCeng-kjv2006': 'ecclesiastes',
  '23-SNGeng-kjv2006': 'song-of-songs',
  '24-ISAeng-kjv2006': 'isaiah',
  '25-JEReng-kjv2006': 'jeremiah',
  '26-LAMeng-kjv2006': 'lamentations',
  '27-EZKeng-kjv2006': 'ezekiel',
  '28-DANeng-kjv2006': 'daniel',
  '29-HOSeng-kjv2006': 'hosea',
  '30-JOLeng-kjv2006': 'joel',
  '31-AMOeng-kjv2006': 'amos',
  '32-OBAeng-kjv2006': 'obadiah',
  '33-JONeng-kjv2006': 'jonah',
  '34-MICeng-kjv2006': 'micah',
  '35-NAMeng-kjv2006': 'nahum',
  '36-HABeng-kjv2006': 'habakkuk',
  '37-ZEPeng-kjv2006': 'zephaniah',
  '38-HAGeng-kjv2006': 'haggai',
  '39-ZECeng-kjv2006': 'zechariah',
  '40-MALeng-kjv2006': 'malachi',
  '70-MATeng-kjv2006': 'matthew',
  '71-MRKeng-kjv2006': 'mark',
  '72-LUKeng-kjv2006': 'luke',
  '73-JHNeng-kjv2006': 'john',
  '74-ACTeng-kjv2006': 'acts',
  '75-ROMeng-kjv2006': 'romans',
  '76-1COeng-kjv2006': '1-corinthians',
  '77-2COeng-kjv2006': '2-corinthians',
  '78-GALeng-kjv2006': 'galatians',
  '79-EPHeng-kjv2006': 'ephesians',
  '80-PHPeng-kjv2006': 'philippians',
  '81-COLeng-kjv2006': 'colossians',
  '82-1THeng-kjv2006': '1-thessalonians',
  '83-2THeng-kjv2006': '2-thessalonians',
  '84-1TIeng-kjv2006': '1-timothy',
  '85-2TIeng-kjv2006': '2-timothy',
  '86-TITeng-kjv2006': 'titus',
  '87-PHMeng-kjv2006': 'philemon',
  '88-HEBeng-kjv2006': 'hebrews',
  '89-JASeng-kjv2006': 'james',
  '90-1PEeng-kjv2006': '1-peter',
  '91-2PEeng-kjv2006': '2-peter',
  '92-1JNeng-kjv2006': '1-john',
  '93-2JNeng-kjv2006': '2-john',
  '94-3JNeng-kjv2006': '3-john',
  '95-JUDeng-kjv2006': 'jude',
  '96-REVeng-kjv2006': 'revelation',
};

/**
 * Extract words with Strong's numbers from a verse line.
 * Handles: \w word|strong="H1234"\w*  and  \nd \+w LORD|strong="H3068"\+w*\nd*
 */
function parseVerseWords(rawLine) {
  const words = [];
  
  // Match \w word|strong="X"\w* and \nd \+w word|strong="X"\+w*\nd* patterns
  const wordRegex = /\\(?:\+w|w)\s+([^|\\]+)\|strong="([^"]+)"\\(?:\+w|w)\*/g;
  let match;
  
  while ((match = wordRegex.exec(rawLine)) !== null) {
    words.push({
      text: match[1].trim(),
      strong: match[2],
    });
  }
  
  return words;
}

/**
 * Clean a verse line to plain text.
 * Removes all USFM markers, footnotes, Strong's references.
 */
function cleanVerseText(rawLine) {
  let text = rawLine;
  
  // Remove footnotes: \f ... \f*
  text = text.replace(/\\f\s.*?\\f\*/g, '');
  
  // Remove \nd markers
  text = text.replace(/\\nd\s*/g, '');
  text = text.replace(/\\nd\*/g, '');
  
  // Extract word text from \w word|strong="..."\w* → word
  text = text.replace(/\\(?:\+w|w)\s+([^|\\]+)\|[^\\]*\\(?:\+w|w)\*/g, '$1');
  
  // Remove \add ... \add* (italicized/added words) but keep the text
  text = text.replace(/\\add\s*/g, '');
  text = text.replace(/\\add\*/g, '');
  
  // Remove paragraph markers
  text = text.replace(/\\p\s*/g, '');
  
  // Remove pilcrow
  text = text.replace(/¶\s*/g, '');
  
  // Clean up whitespace
  text = text.replace(/\s+/g, ' ').trim();
  
  return text;
}

/**
 * Parse a single USFM file into chapters with verses.
 */
function parseUSFMFile(filePath, bookSlug) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');
  
  const chapters = {}; // chapterNum → verses[]
  let currentChapter = 0;
  let currentVerseLines = []; // accumulate multi-line verses
  let currentVerseNum = 0;
  
  function flushVerse() {
    if (currentVerseNum > 0 && currentVerseLines.length > 0) {
      const rawLine = currentVerseLines.join(' ');
      const text = cleanVerseText(rawLine);
      const words = parseVerseWords(rawLine);
      
      if (!chapters[currentChapter]) {
        chapters[currentChapter] = [];
      }
      
      const verse = { number: currentVerseNum, text };
      if (words.length > 0) {
        verse.words = words;
      }
      chapters[currentChapter].push(verse);
    }
    currentVerseLines = [];
  }
  
  for (const line of lines) {
    const trimmed = line.trim();
    
    // Chapter marker: \c N
    if (trimmed.startsWith('\\c ')) {
      flushVerse();
      currentChapter = parseInt(trimmed.replace('\\c ', '').trim(), 10);
      currentVerseNum = 0;
      continue;
    }
    
    // Verse marker: \v N text...
    const verseMatch = trimmed.match(/^\\v\s+(\d+)\s+(.*)/);
    if (verseMatch) {
      flushVerse();
      currentVerseNum = parseInt(verseMatch[1], 10);
      currentVerseLines = [verseMatch[2]];
      continue;
    }
    
    // Skip header lines
    if (trimmed.startsWith('\\id ') || trimmed.startsWith('\\h ') || 
        trimmed.startsWith('\\toc') || trimmed.startsWith('\\mt')) {
      continue;
    }
    
    // Continuation line (paragraph markers or text continuation)
    if (currentVerseNum > 0 && trimmed && !trimmed.startsWith('\\c ')) {
      // Remove leading \p or \q markers
      const cleaned = trimmed.replace(/^\\[pq]\d?\s*/, '');
      if (cleaned) {
        currentVerseLines.push(cleaned);
      }
    }
  }
  
  // Flush last verse
  flushVerse();
  
  return chapters;
}

/**
 * Write chapter JSON files for a book.
 */
function writeBookChapters(bookSlug, chapters) {
  const bookDir = path.join(OUTPUT_DIR, bookSlug);
  fs.mkdirSync(bookDir, { recursive: true });
  
  let totalVerses = 0;
  let totalWords = 0;
  
  for (const [chapterNum, verses] of Object.entries(chapters)) {
    const chapterData = {
      version: 'kjv',
      book: bookSlug,
      chapter: parseInt(chapterNum, 10),
      verses,
    };
    
    const outPath = path.join(bookDir, `${chapterNum}.json`);
    fs.writeFileSync(outPath, JSON.stringify(chapterData, null, 2), 'utf-8');
    
    totalVerses += verses.length;
    for (const v of verses) {
      totalWords += (v.words || []).length;
    }
  }
  
  return { chapters: Object.keys(chapters).length, verses: totalVerses, words: totalWords };
}

// Main
function main() {
  console.log('🔤 Parsing KJV USFM files with Strong\'s numbers...\n');
  
  // Clean output dir
  if (fs.existsSync(OUTPUT_DIR)) {
    fs.rmSync(OUTPUT_DIR, { recursive: true });
  }
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  
  const usfmFiles = fs.readdirSync(KJV_DIR).filter(f => f.endsWith('.usfm')).sort();
  
  let totalBooks = 0;
  let totalChapters = 0;
  let totalVerses = 0;
  let totalWords = 0;
  
  for (const filename of usfmFiles) {
    const baseName = filename.replace('.usfm', '');
    const slug = FILE_TO_SLUG[baseName];
    
    if (!slug) {
      console.warn(`⚠️  No slug mapping for: ${filename}, skipping`);
      continue;
    }
    
    const filePath = path.join(KJV_DIR, filename);
    const chapters = parseUSFMFile(filePath, slug);
    const stats = writeBookChapters(slug, chapters);
    
    totalBooks++;
    totalChapters += stats.chapters;
    totalVerses += stats.verses;
    totalWords += stats.words;
    
    console.log(`  ✅ ${slug}: ${stats.chapters} chapters, ${stats.verses} verses, ${stats.words} Strong's words`);
  }
  
  console.log(`\n📊 Total: ${totalBooks} books, ${totalChapters} chapters, ${totalVerses} verses, ${totalWords} Strong's word references`);
  console.log(`📁 Output: ${OUTPUT_DIR}`);
}

main();
