import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const portableDir = path.join(root, 'portable');
const distDir = path.join(root, 'dist');
const releaseDir = path.join(root, 'release');
const outZip = path.join(releaseDir, 'PinyinStudio-Portable-Offline.zip');
const ZIP_ROOT = 'PinyinStudio-Portable';

if (!fs.existsSync(path.join(distDir, 'index.html'))) {
  console.error('ERROR: dist/index.html missing. Run `npm run build` first.');
  process.exit(1);
}

// Precompute CRC32 table
const crcTable = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[i] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function dosDateTime(date = new Date()) {
  const year = Math.max(1980, date.getFullYear());
  const dosDate = ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  const dosTime = (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2);
  return { dosDate, dosTime };
}

function walkFiles(dir, basePrefix = '') {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const abs = path.join(dir, entry.name);
    const rel = basePrefix ? `${basePrefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) out.push(...walkFiles(abs, rel));
    else if (entry.isFile()) out.push({ abs, rel });
  }
  return out;
}

const ALREADY_COMPRESSED = new Set(['.mp3', '.jpg', '.jpeg', '.png', '.webp', '.zip', '.woff2']);
const EXEC_FILES = new Set([`${ZIP_ROOT}/Avvia.command`, `${ZIP_ROOT}/bin/server-unix.py`]);
const LF_FILES = new Set([`${ZIP_ROOT}/Avvia.command`, `${ZIP_ROOT}/bin/server-unix.py`]);
const CRLF_FILES = new Set([`${ZIP_ROOT}/Avvia.bat`]);

const entries = [
  ...walkFiles(portableDir).map((f) => ({ abs: f.abs, zipPath: `${ZIP_ROOT}/${f.rel}` })),
  ...walkFiles(distDir).map((f) => ({ abs: f.abs, zipPath: `${ZIP_ROOT}/dist/${f.rel}` })),
];

fs.mkdirSync(releaseDir, { recursive: true });

const chunks = [];
const centralDir = [];
let offset = 0;
const now = new Date();
const { dosDate, dosTime } = dosDateTime(now);

for (const item of entries) {
  let raw = fs.readFileSync(item.abs);
  if (LF_FILES.has(item.zipPath)) {
    raw = Buffer.from(raw.toString('utf8').replace(/\r\n/g, '\n'), 'utf8');
  } else if (CRLF_FILES.has(item.zipPath)) {
    raw = Buffer.from(raw.toString('utf8').replace(/\r?\n/g, '\r\n'), 'utf8');
  }

  const ext = path.extname(item.zipPath).toLowerCase();
  const useStore = ALREADY_COMPRESSED.has(ext);
  const compData = useStore ? raw : zlib.deflateRawSync(raw, { level: 6 });
  const method = useStore ? 0 : 8;
  const crc = crc32(raw);
  const nameBuf = Buffer.from(item.zipPath, 'utf8');
  const isExec = EXEC_FILES.has(item.zipPath);
  const unixMode = isExec ? 0o100755 : 0o100644;
  const externalAttrs = (unixMode << 16) >>> 0;

  // Local file header (30 bytes + name)
  const localHdr = Buffer.alloc(30);
  localHdr.writeUInt32LE(0x04034b50, 0);
  localHdr.writeUInt16LE(20, 4); // version needed
  localHdr.writeUInt16LE(0x0800, 6); // UTF-8 flag
  localHdr.writeUInt16LE(method, 8);
  localHdr.writeUInt16LE(dosTime, 10);
  localHdr.writeUInt16LE(dosDate, 12);
  localHdr.writeUInt32LE(crc, 14);
  localHdr.writeUInt32LE(compData.length, 18);
  localHdr.writeUInt32LE(raw.length, 22);
  localHdr.writeUInt16LE(nameBuf.length, 26);
  localHdr.writeUInt16LE(0, 28);

  chunks.push(localHdr, nameBuf, compData);

  // Central directory header (46 bytes + name)
  const cdHdr = Buffer.alloc(46);
  cdHdr.writeUInt32LE(0x02014b50, 0);
  cdHdr.writeUInt16LE((3 << 8) | 20, 4); // version made by: Unix (3) + 2.0
  cdHdr.writeUInt16LE(20, 6); // version needed
  cdHdr.writeUInt16LE(0x0800, 8); // UTF-8 flag
  cdHdr.writeUInt16LE(method, 10);
  cdHdr.writeUInt16LE(dosTime, 12);
  cdHdr.writeUInt16LE(dosDate, 14);
  cdHdr.writeUInt32LE(crc, 16);
  cdHdr.writeUInt32LE(compData.length, 20);
  cdHdr.writeUInt32LE(raw.length, 24);
  cdHdr.writeUInt16LE(nameBuf.length, 28);
  cdHdr.writeUInt16LE(0, 30);
  cdHdr.writeUInt16LE(0, 32);
  cdHdr.writeUInt16LE(0, 34);
  cdHdr.writeUInt16LE(0, 36);
  cdHdr.writeUInt32LE(externalAttrs, 38);
  cdHdr.writeUInt32LE(offset, 42);

  centralDir.push(cdHdr, nameBuf);
  offset += localHdr.length + nameBuf.length + compData.length;
}

const cdBuf = Buffer.concat(centralDir);
const eocd = Buffer.alloc(22);
eocd.writeUInt32LE(0x06054b50, 0);
eocd.writeUInt16LE(0, 4);
eocd.writeUInt16LE(0, 6);
eocd.writeUInt16LE(entries.length, 8);
eocd.writeUInt16LE(entries.length, 10);
eocd.writeUInt32LE(cdBuf.length, 12);
eocd.writeUInt32LE(offset, 16);
eocd.writeUInt16LE(0, 20);

const finalZip = Buffer.concat([...chunks, cdBuf, eocd]);
fs.writeFileSync(outZip, finalZip);

console.log(
  `PACKAGED: ${outZip}\n` +
    `Files: ${entries.length} | ZIP size: ${(finalZip.length / (1024 * 1024)).toFixed(2)} MB`
);
