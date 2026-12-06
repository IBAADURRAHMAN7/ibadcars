// Rasterises the garage-door app icon into the PNG sizes the PWA manifest needs.
// No dependencies: shapes are drawn with 4x4 supersampling and encoded with zlib.
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'icons');
mkdirSync(outDir, { recursive: true });

const INK = [0x1a, 0x24, 0x33];
const BLUE = [0x8e, 0xc5, 0xe8];
const ORANGE = [0xf2, 0x6b, 0x1d];

function inPolygon(x, y, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

// Geometry in a 64-unit box, mirroring public/favicon.svg. `pad` shrinks it for maskable icons.
function colorAt(u, v) {
  if (inPolygon(u, v, [[12, 28], [32, 14], [52, 28], [52, 52], [12, 52]])) {
    if (u >= 12 && u <= 52 && v >= 49 && v <= 52) return ORANGE;
    for (const top of [31, 37, 43]) if (u >= 18 && u <= 46 && v >= top && v <= top + 3) return INK;
    return BLUE;
  }
  return INK;
}

function render(size, pad = 0) {
  const ss = 4;
  const rows = [];
  for (let y = 0; y < size; y++) {
    const row = Buffer.alloc(1 + size * 3);
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0;
      for (let sy = 0; sy < ss; sy++) {
        for (let sx = 0; sx < ss; sx++) {
          const px = (x + (sx + 0.5) / ss) / size;
          const py = (y + (sy + 0.5) / ss) / size;
          const u = ((px - pad) / (1 - 2 * pad)) * 64;
          const v = ((py - pad) / (1 - 2 * pad)) * 64;
          const c = colorAt(u, v);
          r += c[0]; g += c[1]; b += c[2];
        }
      }
      const n = ss * ss;
      row[1 + x * 3] = Math.round(r / n);
      row[2 + x * 3] = Math.round(g / n);
      row[3 + x * 3] = Math.round(b / n);
    }
    rows.push(row);
  }
  return encodePng(size, size, Buffer.concat(rows));
}

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const byte of buf) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
function encodePng(w, h, raw) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

writeFileSync(join(outDir, 'icon-192.png'), render(192));
writeFileSync(join(outDir, 'icon-512.png'), render(512));
writeFileSync(join(outDir, 'icon-maskable-512.png'), render(512, 0.12));
writeFileSync(join(outDir, 'apple-touch-icon.png'), render(180, 0.06));
console.log('Icons written to', outDir);
