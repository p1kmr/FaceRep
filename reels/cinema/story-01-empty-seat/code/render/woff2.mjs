// Turns a WOFF2 font into a plain TTF, because the installed drawing library can't read WOFF2 by itself.
// Only what the reels' three fonts need: TrueType outlines, with or without the glyf/loca transform.

import { brotliDecompressSync } from 'node:zlib';

const TAGS = ('cmap head hhea hmtx maxp name OS/2 post cvt  fpgm glyf loca prep CFF  VORG EBDT EBLC gasp hdmx kern LTSH PCLT VDMX vhea vmtx BASE GDEF GPOS GSUB EBSC JSTF MATH CBDT '
  + 'CBLC COLR CPAL SVG  sbix acnt avar bdat bloc bsln cvar fdsc feat fmtx fvar gvar hsty just lcar mort morx opbd prop trak Zapf Silf Glat Gloc Feat Sill');
const tagOf = (i) => TAGS.slice(i * 5, i * 5 + 4);

class Reader {
  constructor(b, at = 0) { this.b = b; this.at = at; }
  u8() { return this.b[this.at++]; }
  u16() { const v = this.b.readUInt16BE(this.at); this.at += 2; return v; }
  i16() { const v = this.b.readInt16BE(this.at); this.at += 2; return v; }
  u32() { const v = this.b.readUInt32BE(this.at); this.at += 4; return v; }
  take(n) { const v = this.b.subarray(this.at, this.at + n); this.at += n; return v; }
  base128() { let v = 0; for (let i = 0; i < 5; i++) { const x = this.u8(); v = v * 128 + (x & 127); if (!(x & 128)) return v; } throw new Error('base128'); }
  short255() { const x = this.u8(); return x === 253 ? this.u16() : x === 255 ? this.u8() + 253 : x === 254 ? this.u8() + 506 : x; }
}

export function woff2ToTtf(file) {
  const r = new Reader(file);
  if (r.u32() !== 0x774f4632) throw new Error('not WOFF2');
  const flavor = r.u32();
  r.at = 12;
  const count = r.u16();
  r.at = 20;
  const packed = r.u32();
  r.at = 48;
  const tables = [];
  for (let i = 0; i < count; i++) {
    const flags = r.u8(), known = flags & 63, version = flags >> 6;
    const tag = known === 63 ? r.take(4).toString('latin1') : tagOf(known);
    const size = r.base128(), changed = tag === 'glyf' || tag === 'loca' ? version === 0 : version !== 0;
    tables.push({ tag, size, changed, length: changed ? r.base128() : size });
  }
  const data = brotliDecompressSync(file.subarray(r.at, r.at + packed));
  let at = 0;
  for (const t of tables) (t.data = data.subarray(at, at + t.length)), (at += t.length);
  const by = Object.fromEntries(tables.map((t) => [t.tag, t]));
  if (by.glyf?.changed) {
    const { glyf, loca, xMins, long } = glyphs(by.glyf.data);
    by.glyf.data = glyf;
    by.loca.data = loca;
    by.head.data = Buffer.from(by.head.data);
    by.head.data.writeInt16BE(long, 50);
    if (by.hmtx?.changed) by.hmtx.data = metrics(by.hmtx.data, by.hhea.data.readUInt16BE(34), xMins);
  } else if (by.hmtx?.changed) throw new Error('hmtx without glyf');
  return build(flavor, tables);
}

function glyphs(b) {
  const r = new Reader(b);
  r.u16();
  const options = r.u16(), count = r.u16();
  r.u16();
  const sizes = Array.from({ length: 7 }, () => r.u32()), streams = sizes.map((n) => new Reader(r.take(n)));
  const [contours, points, flags, coords, composite, boxes, instructions] = streams;
  const overlap = options & 1 ? r.take((count + 7) >> 3) : null;
  const bitmap = boxes.take(((count + 31) >> 5) << 2), out = [], offsets = [0], xMins = [];
  let total = 0;
  for (let g = 0; g < count; g++) {
    const n = contours.i16(), boxed = bitmap[g >> 3] & (128 >> (g & 7));
    let glyph = Buffer.alloc(0), box = null;
    if (n === 0) { if (boxed) throw new Error('box on an empty glyph'); xMins.push(0); }
    else if (n > 0) {
      const ends = [];
      let sum = 0;
      for (let i = 0; i < n; i++) ends.push((sum += points.short255()) - 1);
      const pts = [];
      let x = 0, y = 0;
      for (let i = 0; i < sum; i++) {
        const f = flags.u8(), on = !(f & 128), [dx, dy] = triplet(f & 127, coords);
        pts.push([(x += dx), (y += dy), on, dx, dy]);
      }
      const len = coords.short255(), code = instructions.take(len);
      box = boxed ? [boxes.i16(), boxes.i16(), boxes.i16(), boxes.i16()] : [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))];
      glyph = simple(n, box, ends, code, pts, overlap && overlap[g >> 3] & (128 >> (g & 7)));
      xMins.push(box[0]);
    } else {
      const from = composite.at;
      let more = true, coded = false;
      while (more) {
        const f = composite.u16();
        composite.at += 2 + (f & 1 ? 4 : 2) + (f & 8 ? 2 : f & 64 ? 4 : f & 128 ? 8 : 0);
        coded ||= !!(f & 256);
        more = !!(f & 32);
      }
      const parts = composite.b.subarray(from, composite.at), head = Buffer.alloc(10);
      box = [boxes.i16(), boxes.i16(), boxes.i16(), boxes.i16()];
      head.writeInt16BE(-1, 0);
      box.forEach((v, i) => head.writeInt16BE(v, 2 + i * 2));
      const tail = [];
      if (coded) { const len = coords.short255(), l = Buffer.alloc(2); l.writeUInt16BE(len); tail.push(l, instructions.take(len)); }
      glyph = Buffer.concat([head, parts, ...tail]);
      xMins.push(box[0]);
    }
    if (glyph.length % 4) glyph = Buffer.concat([glyph, Buffer.alloc(4 - (glyph.length % 4))]);
    out.push(glyph);
    offsets.push((total += glyph.length));
  }
  const loca = Buffer.alloc(offsets.length * 4);
  offsets.forEach((o, i) => loca.writeUInt32BE(o, i * 4));
  return { glyf: Buffer.concat(out), loca, xMins, long: 1 };
}

function triplet(f, r) {
  const sign = (bit, v) => (bit ? v : -v);
  if (f < 10) return [0, sign(f & 1, ((f & 14) << 7) + r.u8())];
  if (f < 20) return [sign(f & 1, (((f - 10) & 14) << 7) + r.u8()), 0];
  if (f < 84) { const b0 = f - 20, b1 = r.u8(); return [sign(f & 1, 1 + (b0 & 0x30) + (b1 >> 4)), sign((f >> 1) & 1, 1 + ((b0 & 0x0c) << 2) + (b1 & 15))]; }
  if (f < 120) { const b0 = f - 84, dx = r.u8(), dy = r.u8(); return [sign(f & 1, 1 + (Math.floor(b0 / 12) << 8) + dx), sign((f >> 1) & 1, 1 + (Math.floor((b0 % 12) / 4) << 8) + dy)]; }
  if (f < 124) { const a = r.u8(), b = r.u8(), d = r.u8(); return [sign(f & 1, (a << 4) + (b >> 4)), sign((f >> 1) & 1, ((b & 15) << 8) + d)]; }
  const a = r.u8(), b = r.u8(), d = r.u8(), e = r.u8();
  return [sign(f & 1, (a << 8) + b), sign((f >> 1) & 1, (d << 8) + e)];
}

function simple(n, box, ends, code, pts, overlap) {
  const head = Buffer.alloc(10 + n * 2 + 2);
  head.writeInt16BE(n, 0);
  box.forEach((v, i) => head.writeInt16BE(v, 2 + i * 2));
  ends.forEach((v, i) => head.writeUInt16BE(v, 10 + i * 2));
  head.writeUInt16BE(code.length, 10 + n * 2);
  const f = Buffer.alloc(pts.length), xy = Buffer.alloc(pts.length * 4);
  pts.forEach(([, , on, dx, dy], i) => {
    f[i] = (on ? 1 : 0) | (i === 0 && overlap ? 64 : 0);
    xy.writeInt16BE(dx, i * 2);
    xy.writeInt16BE(dy, pts.length * 2 + i * 2);
  });
  return Buffer.concat([head, code, f, xy]);
}

function metrics(b, wide, xMins) {
  const r = new Reader(b), flags = r.u8(), n = xMins.length, out = Buffer.alloc(wide * 4 + (n - wide) * 2);
  for (let i = 0; i < wide; i++) out.writeUInt16BE(r.u16(), i * 4);
  for (let i = 0; i < wide; i++) out.writeInt16BE(flags & 1 ? xMins[i] : r.i16(), i * 4 + 2);
  for (let i = wide; i < n; i++) out.writeInt16BE(flags & 2 ? xMins[i] : r.i16(), wide * 4 + (i - wide) * 2);
  return out;
}

function build(flavor, tables) {
  const list = [...tables].sort((a, b) => (a.tag < b.tag ? -1 : 1)), n = list.length, p = 2 ** Math.floor(Math.log2(n));
  const head = Buffer.alloc(12 + n * 16), parts = [head];
  head.writeUInt32BE(flavor, 0);
  [n, p * 16, Math.log2(p), n * 16 - p * 16].forEach((v, i) => head.writeUInt16BE(v, 4 + i * 2));
  let at = head.length;
  list.forEach(({ tag, data }, i) => {
    const padded = Buffer.concat([data, Buffer.alloc((4 - (data.length % 4)) % 4)]);
    let sum = 0;
    for (let k = 0; k < padded.length; k += 4) sum = (sum + padded.readUInt32BE(k)) >>> 0;
    head.write(tag, 12 + i * 16, 'latin1');
    head.writeUInt32BE(sum, 16 + i * 16);
    head.writeUInt32BE(at, 20 + i * 16);
    head.writeUInt32BE(data.length, 24 + i * 16);
    parts.push(padded);
    at += padded.length;
  });
  return Buffer.concat(parts);
}
