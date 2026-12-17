#!/usr/bin/env node
/**
 * Build a search index from all Bible verse JSONs (RV1909 + KJV).
 * Output: public/data/search-index.json
 * 
 * Structure: Array of { v: "rv1909", b: "genesis", c: 1, n: 1, t: "text..." }
 * Kept minimal: ~3MB compressed for full Bible.
 */

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'public', 'data', 'bible');
const OUTPUT_PATH = path.join(__dirname, '..', 'public', 'data', 'search-index.json');

const VERSIONS = ['rv1909', 'kjv'];

function buildIndex() {
  console.log('🔍 Building search index...\n');
  
  const entries = [];
  
  for (const version of VERSIONS) {
    const versionDir = path.join(DATA_DIR, version);
    if (!fs.existsSync(versionDir)) {
      console.warn(`  ⚠️  ${version} directory not found, skipping`);
      continue;
    }
    
    const bookDirs = fs.readdirSync(versionDir).filter(d => 
      fs.statSync(path.join(versionDir, d)).isDirectory()
    );
    
    let verseCount = 0;
    
    for (const bookDir of bookDirs) {
      const bookPath = path.join(versionDir, bookDir);
      const chapterFiles = fs.readdirSync(bookPath).filter(f => f.endsWith('.json')).sort((a, b) => {
        return parseInt(a) - parseInt(b);
      });
      
      for (const chapterFile of chapterFiles) {
        try {
          const data = JSON.parse(fs.readFileSync(path.join(bookPath, chapterFile), 'utf-8'));
          const bookSlug = data.book || bookDir;
          const chapterNum = data.chapter || parseInt(chapterFile);
          
          for (const verse of (data.verses || [])) {
            entries.push({
              v: version,
              b: bookSlug,
              c: chapterNum,
              n: verse.number,
              t: verse.text,
            });
            verseCount++;
          }
        } catch (e) {
          // skip malformed files
        }
      }
    }
    
    console.log(`  ✅ ${version}: ${verseCount} verses indexed`);
  }
  
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(entries), 'utf-8');
  
  const sizeMB = (fs.statSync(OUTPUT_PATH).size / 1024 / 1024).toFixed(2);
  console.log(`\n📊 Total: ${entries.length} verses`);
  console.log(`📁 Output: ${OUTPUT_PATH} (${sizeMB} MB)`);
}

buildIndex();
