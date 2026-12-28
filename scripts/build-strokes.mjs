// Generates compact offline SVG stroke data for every unique Hanzi used in NCC1 L1–14
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const lessonsDir = path.join(root, 'src', 'data', 'lessons');
const dataDir = path.join(root, 'node_modules', 'hanzi-writer-data');
const outFile = path.join(root, 'src', 'data', 'strokes.json');

const hanziRe = /[\u4e00-\u9fff]/g;
const uniqueChars = new Set();

// Scan lessons JSON files
for (const fn of fs.readdirSync(lessonsDir)) {
  if (!fn.endsWith('.json')) continue;
  const content = fs.readFileSync(path.join(lessonsDir, fn), 'utf8');
  for (const m of content.matchAll(hanziRe)) uniqueChars.add(m[0]);
}

// Scan charDict.ts as well
const charDictPath = path.join(root, 'src', 'data', 'charDict.ts');
if (fs.existsSync(charDictPath)) {
  const content = fs.readFileSync(charDictPath, 'utf8');
  for (const m of content.matchAll(hanziRe)) uniqueChars.add(m[0]);
}

// Compute smart default mnemonic stroke index per tone from median vectors
function pickMnemonicStrokes(medians) {
  const n = medians.length;
  if (n === 0) return { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 };

  let best1 = 0, score1 = -Infinity; // flat horizontal (tone 1 ¯)
  let best2 = 0, score2 = -Infinity; // rising upward-right (tone 2 ˊ)
  let best3 = 0, score3 = -Infinity; // curved/dipping/hooked (tone 3 ˇ)
  let best4 = 0, score4 = -Infinity; // falling right-down (tone 4 ˋ)
  let best5 = 0, score5 = Infinity;  // shortest dot/compact stroke (tone 5 ·)

  for (let i = 0; i < n; i++) {
    const pts = medians[i];
    if (!pts || pts.length < 2) continue;
    const [x0, y0] = pts[0];
    const [x1, y1] = pts[pts.length - 1];
    // hanzi-writer coords: y increases UPWARDS
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const pathLen = pts.slice(1).reduce((sum, p, idx) => sum + Math.hypot(p[0] - pts[idx][0], p[1] - pts[idx][1]), 0);
    const curvature = pathLen / len; // >1 means bent/hooked/V-shaped

    // Tone 1: long & horizontal
    const s1 = Math.abs(dx) * 1.1 - Math.abs(dy) * 2.2;
    if (s1 > score1) { score1 = s1; best1 = i; }

    // Tone 2: rises upward-right (dy > 0, dx > 0) or upward-left/right diagonal
    const s2 = (dy > 0 && dx > 0 ? 500 : 0) + dy * 1.2 + Math.abs(dx) * 0.6;
    if (s2 > score2) { score2 = s2; best2 = i; }

    // Tone 3: curved / hooked / bending stroke
    const s3 = (curvature - 1) * 800 + pathLen * 0.25 + (pts.length >= 3 ? 120 : 0);
    if (s3 > score3) { score3 = s3; best3 = i; }

    // Tone 4: falling right-down (dx > 0, dy < 0) or downward diagonal
    const s4 = (dx > 0 && dy < 0 ? 500 : 0) + (-dy) * 1.2 + Math.abs(dx) * 0.6;
    if (s4 > score4) { score4 = s4; best4 = i; }

    // Tone 5: shortest dot/central stroke
    if (pathLen < score5) { score5 = pathLen; best5 = i; }
  }

  return {
    '1': best1,
    '2': best2,
    '3': best3,
    '4': best4,
    '5': best5,
  };
}

const out = {};
let missing = [];

for (const ch of Array.from(uniqueChars).sort()) {
  const file = path.join(dataDir, `${ch}.json`);
  if (!fs.existsSync(file)) {
    missing.push(ch);
    continue;
  }
  const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
  out[ch] = {
    strokes: raw.strokes,
    defaults: pickMnemonicStrokes(raw.medians || []),
  };
}

fs.writeFileSync(outFile, JSON.stringify(out), 'utf8');
console.log(`Built strokes.json: ${Object.keys(out).length} chars, ${(fs.statSync(outFile).size / 1024).toFixed(1)} KB`);
if (missing.length > 0) {
  console.log(`Missing (${missing.length}):`, missing.join(''));
}
