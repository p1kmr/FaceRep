// The explainer look (reels 014 on), after the faceless explainer reels: short captions timed to the voice (2 or 3
// words, white with one keyword in yellow, at 70% of the height), small monospace label chips that type themselves
// and point at something, guide lines that draw themselves on, a glowing scan line, an App Store card, and the pale
// blue and night backgrounds. Times are in seconds; nothing is random.

import { clamp, easeBack, easeOut } from '/page/draw.js';

export const YELLOW = '#FFD233', RED_LINE = '#FF5A4F', CYAN = '#3ED8E4';
const CAPTION_FONT = '"Avenir Next", "Helvetica Neue", Arial, sans-serif';
const MONO = 'Menlo, "SF Mono", monospace';
const UI = '-apple-system, system-ui, "Helvetica Neue", Arial, sans-serif';

// Waits for the system fonts, so the first frame already uses them (reel.js awaits this at the top).
export const fontsReady = () => Promise.all([
  document.fonts.load(`800 80px ${CAPTION_FONT}`), document.fonts.load(`bold 34px ${MONO}`), document.fonts.load(`600 40px ${UI}`),
]);

// Captions from the voice: lines { id: ['That *double chin*', 'might not be *fat*'] } (words in *stars* are yellow,
// the chunks' words in order must be the clip's words), words { id: [[word, start, end]] } from reels/words.mjs, and
// at { id: when the clip starts }. Returns [{ from, to, words: [{ text, hi }] }] in time order; each chunk stays until
// the next starts, or for `hold` seconds after its line ends.
export function captions(lines, words, at, hold = 0.5) {
  const out = [];
  for (const [id, chunks] of Object.entries(lines)) {
    const said = words[id];
    let i = 0, hi = false;
    for (const chunk of chunks) {
      const parts = chunk.split(' ').map((raw) => {
        const start = raw.startsWith('*'), end = raw.endsWith('*');
        if (start) hi = true;
        const text = raw.replace(/\*/g, ''), mine = hi;
        if (end) hi = false;
        return { text, hi: mine };
      });
      const first = said[i];
      parts.forEach((w) => {
        const spoken = said[i++]?.[0].replace(/[.,:;!?]+$/, '');
        if (spoken !== w.text.replace(/[.,:;!?]+$/, '')) throw new Error(`caption ${id}: "${w.text}" is not the clip's word "${spoken}"`);
      });
      out.push({ from: at[id] + first[1], end: at[id] + said[i - 1][2], words: parts.map((w) => ({ ...w, text: w.text.replace(/[.,:;!?]+$/, '') })) });
    }
    if (i !== said.length) throw new Error(`caption ${id}: the chunks have ${i} words, the clip ${said.length}`);
  }
  out.sort((a, b) => a.from - b.from);
  out.forEach((ch, k) => (ch.to = Math.min(out[k + 1]?.from ?? Infinity, ch.end + hold)));
  return out;
}

// Draws the caption on screen at time t, if any.
// Ends each caption at the first shot cut after it starts (cuts: the shots' start times), so a line's last words never
// run on into the next shot.
export const endAtCuts = (list, cuts) =>
  list.map((ch) => ({ ...ch, to: Math.min(ch.to, cuts.find((x) => x > ch.from + 1e-6) ?? Infinity) }));

export function caption(c, list, t, { y = 1344, size = 76 } = {}) {
  const ch = list.find((x) => t >= x.from && t < x.to);
  if (!ch) return;
  const s = t - ch.from, k = 0.9 + 0.1 * easeOut(clamp(s / 0.09));
  c.save();
  c.font = `800 ${size}px ${CAPTION_FONT}`;
  const space = c.measureText(' ').width * 0.9;
  const widths = ch.words.map((w) => c.measureText(w.text).width);
  const total = widths.reduce((a, b) => a + b, 0) + space * (ch.words.length - 1);
  const fit = Math.min(1, 940 / total);
  c.translate(540, y);
  c.scale(k * fit, k * fit);
  c.globalAlpha = clamp(s / 0.06);
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  let x = -total / 2;
  ch.words.forEach((w, i) => {
    c.shadowColor = 'rgba(0, 0, 0, 0.55)';
    c.shadowBlur = 18;
    c.shadowOffsetY = 4;
    c.lineWidth = size * 0.16;
    c.strokeStyle = 'rgba(12, 10, 14, 0.9)';
    c.strokeText(w.text, x, 0);
    c.shadowColor = 'transparent';
    c.fillStyle = w.hi ? YELLOW : '#FFFFFF';
    c.fillText(w.text, x, 0);
    x += widths[i] + space;
  });
  c.restore();
}

// A label chip: monospace capitals on a dark glass pill, typed in, with an optional dashed leader to a point (to:
// [x, y] on screen) and a dot there. texts: [[at, 'CHIN TUCK'], [at2, 'HOLD 5 S']]: each one is retyped at its time.
export function chip(c, t, list, { x, y, to = null, size = 34, align = 'center', out = Infinity } = {}) {
  const now = list.filter(([at]) => t >= at).at(-1);
  if (!now || t >= out) return;
  const [at, str] = now, s = t - at;
  const shown = str.slice(0, Math.ceil(clamp(s / Math.max(0.18, str.length * 0.03)) * str.length));
  const appear = easeOut(clamp((t - list[0][0]) / 0.18)) * (1 - clamp((t - out + 0.15) / 0.15));
  c.save();
  c.globalAlpha = appear;
  c.font = `bold ${size}px ${MONO}`;
  const spacing = size * 0.12;
  const w = c.measureText(str).width + spacing * str.length + size * 1.1, h = size * 1.75;
  const left = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
  if (to) {
    c.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    c.lineWidth = 3;
    c.setLineDash([9, 8]);
    c.beginPath();
    const from = [clamp(to[0], left + 20, left + w - 20), to[1] < y ? y - h / 2 : y + h / 2];
    c.moveTo(...from);
    c.lineTo(...to);
    c.stroke();
    c.setLineDash([]);
    c.fillStyle = '#FFFFFF';
    c.beginPath();
    c.arc(to[0], to[1], 7, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = 'rgba(38, 42, 50, 0.82)';
  c.beginPath();
  c.roundRect(left, y - h / 2, w, h, h * 0.34);
  c.fill();
  c.fillStyle = '#F2F4F7';
  c.textBaseline = 'middle';
  let tx = left + size * 0.55;
  for (const ch of shown) {
    c.fillText(ch, tx, y + size * 0.04);
    tx += c.measureText(ch).width + spacing;
  }
  if (s < Math.max(0.18, str.length * 0.03) + 0.35) { // the cursor while typing, and a moment after
    c.fillRect(tx, y - size * 0.42, size * 0.5, size * 0.84);
  }
  c.restore();
}

// A guide line through screen points, drawn on from `at` over `dur` seconds, with round dots at both ends.
export function guide(c, t, pts, { at, dur = 0.45, color = CYAN, width = 6, alpha = 1, dots = true } = {}) {
  const k = easeOut(clamp((t - at) / dur));
  if (k <= 0 || alpha <= 0) return;
  const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let left = lens.reduce((a, b) => a + b, 0) * k;
  c.save();
  c.globalAlpha = alpha;
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.shadowColor = color;
  c.shadowBlur = 14;
  c.beginPath();
  c.moveTo(...pts[0]);
  let end = pts[0];
  for (let i = 0; i < lens.length && left > 0; i++) {
    const f = Math.min(1, left / lens[i]);
    end = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f];
    c.lineTo(...end);
    left -= lens[i];
  }
  c.stroke();
  if (dots) {
    c.shadowBlur = 0;
    c.fillStyle = '#FFFFFF';
    for (const d of [pts[0], end]) {
      c.beginPath();
      c.arc(d[0], d[1], width * 1.2, 0, Math.PI * 2);
      c.fill();
    }
  }
  c.restore();
}

// A glowing horizontal scan line across the frame at height y.
export function scanLine(c, y, { color = CYAN, alpha = 1 } = {}) {
  c.save();
  c.globalAlpha = alpha;
  const g = c.createLinearGradient(0, y - 60, 0, y + 6);
  g.addColorStop(0, 'rgba(62, 216, 228, 0)');
  g.addColorStop(1, 'rgba(62, 216, 228, 0.28)');
  c.fillStyle = g;
  c.fillRect(0, y - 60, 1080, 66);
  c.shadowColor = color;
  c.shadowBlur = 26;
  c.fillStyle = color;
  c.fillRect(0, y - 4, 1080, 8);
  c.fillStyle = '#E9FDFF';
  c.fillRect(0, y - 1.5, 1080, 3);
  c.restore();
}

// The App Store card: the app's icon, name and "Search … on the App Store", and a GET button.
export function storeCard(c, icon, { y = 1580, pop = 1, name = 'FaceRep: Face Yoga & Jawline', search = 'Search "FaceRep" on the App Store' } = {}) {
  if (pop <= 0) return;
  const k = easeBack(clamp(pop)), w = 920, h = 190, x = 540;
  c.save();
  c.translate(x, y + 60 * (1 - clamp(pop)));
  c.scale(0.94 + 0.06 * k, 0.94 + 0.06 * k);
  c.globalAlpha = clamp(pop * 1.6);
  c.shadowColor = 'rgba(20, 30, 60, 0.28)';
  c.shadowBlur = 40;
  c.shadowOffsetY = 14;
  c.fillStyle = '#FFFFFF';
  c.beginPath();
  c.roundRect(-w / 2, -h / 2, w, h, 44);
  c.fill();
  c.shadowColor = 'transparent';
  const s = 128;
  c.save();
  c.beginPath();
  c.roundRect(-w / 2 + 30, -s / 2, s, s, s * 0.2237);
  c.clip();
  c.drawImage(icon, -w / 2 + 30, -s / 2, s, s);
  c.restore();
  c.textBaseline = 'middle';
  c.fillStyle = '#111317';
  c.font = `700 40px ${UI}`;
  c.fillText(name, -w / 2 + 186, -22, 520);
  c.fillStyle = '#6E737C';
  c.font = `500 29px ${UI}`;
  c.fillText(search, -w / 2 + 186, 26, 520);
  c.fillStyle = '#E5322D';
  c.beginPath();
  c.roundRect(w / 2 - 182, -34, 150, 68, 34);
  c.fill();
  c.fillStyle = '#FFFFFF';
  c.font = `800 34px ${UI}`;
  c.textAlign = 'center';
  c.fillText('GET', w / 2 - 107, 2);
  c.restore();
}

// The pale blue studio background, a touch lighter behind the head.
export function sky(c, { glowX = 620, glowY = 760 } = {}) {
  const g = c.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, '#D3DFF1');
  g.addColorStop(1, '#B4C6E3');
  c.fillStyle = g;
  c.fillRect(0, 0, 1080, 1920);
  const r = c.createRadialGradient(glowX, glowY, 0, glowX, glowY, 900);
  r.addColorStop(0, 'rgba(240, 246, 255, 0.7)');
  r.addColorStop(1, 'rgba(240, 246, 255, 0)');
  c.fillStyle = r;
  c.fillRect(0, 0, 1080, 1920);
}

// Draws fn in figure space: the figure's point (fx, fy) at screen (sx, sy), k screen pixels per unit.
export function camera(c, { fx, fy, sx = 540, sy = 960, k }, fn) {
  c.save();
  c.translate(sx, sy);
  c.scale(k, k);
  c.translate(-fx, -fy);
  fn();
  c.restore();
}
// The screen position of a figure-space point under that camera.
export const toScreen = ([x, y], { fx, fy, sx = 540, sy = 960, k }) => [sx + (x - fx) * k, sy + (y - fy) * k];

// Pop-in helper: 0 before `at`, then up to 1 over d seconds.
export const popIn = (t, at, d = 0.25) => clamp((t - at) / d);
export { easeBack, easeOut, clamp };
