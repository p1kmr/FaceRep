// The camera reels' subject (reels/page/camera): Brody from page/bust with the same face in every shot (K never
// changes: no before and after), posed for the camera tricks. o: x, y (his eye line on the canvas), s (scale),
// face { lid, look, kind, brows, mouth }, and the pose, each 0-1: up (his face tipped back, as a camera from below
// sees it), under (the skin under his chin that a low camera shows), fwd (forehead toward the lens), down (chin
// tipped down a little), muscle (the red neck muscle the app's Chin Lift works, shown down to bust unit `until`).

import { BRODY_HEAD, ears, head, skin } from '/page/bust/head.js';
import { brows, eye, mouth, nose } from '/page/bust/features.js';
import { spikyHair } from '/page/bust/spiky-hair.js';
import { TEE, neck, shoulders, torso } from '/page/bust/clothes.js';
import { L, LINE, LP, clip, ctx, ell, fill, stroke } from '/page/bust/pen.js';
import { place } from '/page/bust/people.js';

const SKIN = { base: '#F2C4A0', shade: '#DFA07C', deep: '#C7835F', light: '#FCE0C8' };
const HAIR = { base: '#E2B556', shade: '#B8862F', light: '#F8DC92', line: '#5E4018', fade: '#B08A52' };
const IRIS = '#3F8FE0', BROW = '#9A6A2A', MUSCLE = '#E5322D';
export const K = 0.7; // his face: the same in every shot

// The head's own scale and lift for a pose: forehead toward the lens makes the head a little bigger, chin down
// lowers it and shortens it a little, a face tipped back raises and shortens it.
const headMove = ({ up = 0, fwd = 0, down = 0 }) => {
  const k = 1 + 0.05 * fwd;
  return { dy: -16 * up + 10 * down, sx: k, sy: k * (1 - 0.1 * up - 0.04 * down) };
};

// The neck's front muscle (platysma), red like the app's muscle pictures, from under the jaw down to the collar,
// shown only above bust unit `until` (a scan line reveals it).
function platysma(nw, nb, amount, until) {
  const sheet = `M ${-nw + 6} 70 C ${-nw + 2} 120, ${-nw - 6} ${nb}, ${-nw - 30} ${nb + 70} L ${nw + 30} ${nb + 70} ` +
    `C ${nw + 6} ${nb}, ${nw - 2} 120, ${nw - 6} 70 Z`;
  clip(`M -400 -400 L 400 -400 L 400 ${until} L -400 ${until} Z`, () => {
    fill(sheet, MUSCLE, 0.55 * amount);
    clip(sheet, () => {
      for (let i = -6; i <= 6; i++) {
        const x = i * 11;
        stroke(`M ${x * 0.7} 80 C ${x * 0.8} 130, ${x * 1.1} ${nb}, ${x * 1.5} ${nb + 70}`, 2.2, '#9E1B17', 0.6 * amount);
      }
    });
  });
}

export function subject(c, o) {
  place(c, o, () => {
    const f = o.face ?? {}, m = headMove(o), H = head(BRODY_HEAD, K), sh = shoulders(K);
    neck(H, SKIN, { ...sh, drop: L(16, 26, K) - 8 * (o.up ?? 0) + 14 * (o.down ?? 0) + 6 * (o.fwd ?? 0), lines: K });
    if (o.muscle) platysma(sh.nw, sh.nb, o.muscle, o.until ?? 999);
    torso('tee', TEE, { ...sh, chest: 0.4 + 0.5 * K });
    const g = ctx();
    g.save();
    g.translate(0, m.dy);
    g.scale(m.sx, m.sy);
    ears(L(100, 86, K), SKIN);
    skin(H, SKIN, { dc: o.under ?? 0, chad: K, round: 1 - K, blush: L(0.35, 0.06, K) });
    for (const s of [-1, 1]) eye(s, { shape: K, iris: IRIS, lid: f.lid ?? 0, look: f.look, kind: f.kind, skin: SKIN.base });
    nose(SKIN, L(19, 15, K));
    if (o.under) for (const s of [-1, 1]) fill(ell(s * 8, 55, 3.4 + 3.4 * o.under, 1.7 + 2.6 * o.under), LINE, 0.7 * o.under);
    mouth(f.mouth ?? 'flat');
    brows({ shape: K, mood: f.brows, color: BROW });
    spikyHair(HAIR, H.d, SKIN.shade);
    g.restore();
  });
}

// Points along his jaw line on the canvas (left ear to chin to right ear), for a guide line drawn over it.
export function jawPoints(o) {
  const T = BRODY_HEAD, p = (key) => LP(T[key][0], T[key][1], K), m = headMove(o);
  const quad = (a, b, d, n) => Array.from({ length: n }, (_, i) => {
    const t = (i + 1) / n, u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]];
  });
  const cubic = (a, b, d, e, n) => Array.from({ length: n }, (_, i) => {
    const t = (i + 1) / n, u = 1 - t, w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    return [0, 1].map((k) => w[0] * a[k] + w[1] * b[k] + w[2] * d[k] + w[3] * e[k]);
  });
  const right = [p('j1'), ...quad(p('j1'), p('q'), p('j2'), 4), ...cubic(p('j2'), p('c3'), p('c4'), p('ch'), 5),
    ...cubic(p('ch'), p('c5'), p('c6'), p('b'), 3)];
  const all = [...right.map(([x, y]) => [-x, y]), ...right.slice(0, -1).reverse()]; // left ear, chin, right ear
  return all.map(([x, y]) => [o.x + o.s * x * m.sx, o.y + o.s * (m.dy + y * m.sy)]);
}

// Where a bust point (x, y) of his head lands on the canvas.
export function onHead(o, [x, y]) {
  const m = headMove(o);
  return [o.x + o.s * x * m.sx, o.y + o.s * (m.dy + y * m.sy)];
}
