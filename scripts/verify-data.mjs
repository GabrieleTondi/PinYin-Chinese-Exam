import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const lessonsDir = path.join(root, 'src', 'data', 'lessons');
const strokes = JSON.parse(fs.readFileSync(path.join(root, 'src', 'data', 'strokes.json'), 'utf8'));
const charDictSrc = fs.readFileSync(path.join(root, 'src', 'data', 'charDict.ts'), 'utf8');
const audioManifestPath = path.join(root, 'src', 'data', 'audioManifest.json');

let errors = 0;
let vocabCount = 0;
let missingImages = [];
let missingStrokes = new Set();
let missingChars = new Set();
let missingAudioVocab = [];
let missingAudioFiles = [];

const hanziRe = /[\u4e00-\u9fff]/g;
const audioManifest = fs.existsSync(audioManifestPath)
  ? JSON.parse(fs.readFileSync(audioManifestPath, 'utf8'))
  : null;

for (const fn of fs.readdirSync(lessonsDir).sort()) {
  if (!fn.endsWith('.json')) continue;
  const data = JSON.parse(fs.readFileSync(path.join(lessonsDir, fn), 'utf8'));
  if (data.number > 14) {
    console.error(`ERROR: Found lesson > 14: ${fn}`);
    errors++;
  }
  vocabCount += data.vocab.length;
  for (const v of data.vocab) {
    if (v.image) {
      const p = path.join(root, 'public', v.image.replace(/^\.\//, ''));
      if (!fs.existsSync(p)) missingImages.push(`${fn}: ${v.image}`);
    }
    for (const m of v.hanzi.matchAll(hanziRe)) {
      if (!strokes[m[0]]) missingStrokes.add(m[0]);
      if (!charDictSrc.includes(`  ${m[0]}:`) && !charDictSrc.includes(`\n  ${m[0]}:`)) missingChars.add(m[0]);
    }
    if (audioManifest) {
      const key = v.hanzi.replace(/\s+/g, ' ').trim();
      const entry = audioManifest[key];
      const hasF = entry && (entry.xiaoxiao || entry.xiaoyi);
      const hasM = entry && (entry.yunxi || entry.yunyang);
      if (!hasF || !hasM) missingAudioVocab.push(`${fn}: ${v.hanzi}`);
    }
  }
  for (const s of data.slideRefs || []) {
    const p = path.join(root, 'public', s.replace(/^\.\//, ''));
    if (!fs.existsSync(p)) missingImages.push(`${fn}: ${s}`);
  }
  for (const ex of data.exercises || []) {
    for (const it of ex.items || []) {
      if (it.image) {
        const p = path.join(root, 'public', it.image.replace(/^\.\//, ''));
        if (!fs.existsSync(p)) missingImages.push(`${fn} (${ex.id}/${it.id}): ${it.image}`);
      }
    }
  }
}

// Check examSets image refs
const examSrc = fs.readFileSync(path.join(root, 'src', 'data', 'examSets.ts'), 'utf8');
for (const m of examSrc.matchAll(/\.\/photo\/[^'"]+/g)) {
  const p = path.join(root, 'public', m[0].replace(/^\.\//, ''));
  if (!fs.existsSync(p)) missingImages.push(`examSets.ts: ${m[0]}`);
}

// Check textbookListening.ts image refs and F/M audio coverage
let missingAudioTextbook = [];
const tbPath = path.join(root, 'src', 'data', 'textbookListening.ts');
if (fs.existsSync(tbPath)) {
  const tbSrc = fs.readFileSync(tbPath, 'utf8');
  for (const m of tbSrc.matchAll(/\.\/photo\/[^'"]+/g)) {
    const p = path.join(root, 'public', m[0].replace(/^\.\//, ''));
    if (!fs.existsSync(p)) missingImages.push(`textbookListening.ts: ${m[0]}`);
  }
  if (audioManifest) {
    for (const m of tbSrc.matchAll(/\b(?:zh|answerZh):\s*(['"])(.*?)\1/g)) {
      const val = m[2].replace(/\s+/g, ' ').trim();
      if (!/[\u4e00-\u9fff]/.test(val)) continue;
      const entry = audioManifest[val];
      const hasF = entry && (entry.xiaoxiao || entry.xiaoyi);
      const hasM = entry && (entry.yunxi || entry.yunyang);
      if (!hasF || !hasM) missingAudioTextbook.push(val);
    }
  }
}

// Verify all MP3 files referenced by audioManifest exist and are non-empty (>500 bytes)
let totalAudioFiles = 0;
if (audioManifest) {
  for (const [text, voices] of Object.entries(audioManifest)) {
    for (const [vid, rel] of Object.entries(voices)) {
      totalAudioFiles++;
      const p = path.join(root, 'public', rel.replace(/^\.\//, ''));
      if (!fs.existsSync(p) || fs.statSync(p).size <= 500) {
        missingAudioFiles.push(`${text} [${vid}]: ${rel}`);
      }
    }
  }
} else {
  console.error('ERROR: src/data/audioManifest.json missing!');
  errors++;
}

console.log(`Total lessons verified: ${fs.readdirSync(lessonsDir).filter((f) => f.endsWith('.json')).length}`);
console.log(`Total authentic vocab items (L0–L14): ${vocabCount}`);
console.log(`Missing images: ${missingImages.length}`, missingImages);
console.log(`Missing strokes in vocab: ${missingStrokes.size}`, Array.from(missingStrokes).join(''));
console.log(`Missing charDict entries in vocab: ${missingChars.size}`, Array.from(missingChars).join(''));
console.log(`Audio manifest texts: ${audioManifest ? Object.keys(audioManifest).length : 0}, MP3 refs: ${totalAudioFiles}`);
console.log(`Vocab missing F/M audio: ${missingAudioVocab.length}`, missingAudioVocab.slice(0, 10));
console.log(`Textbook listening missing F/M audio: ${missingAudioTextbook.length}`, missingAudioTextbook.slice(0, 10));
console.log(`Missing/empty MP3 files: ${missingAudioFiles.length}`, missingAudioFiles.slice(0, 10));

if (errors > 0 || missingImages.length > 0 || missingAudioVocab.length > 0 || missingAudioTextbook.length > 0 || missingAudioFiles.length > 0) process.exit(1);
console.log('DATA INTEGRITY: PASS');
