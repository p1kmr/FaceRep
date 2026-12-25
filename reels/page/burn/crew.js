// The doormen: a cloud who should stop the UV and is on its phone, and a tube of sunscreen who takes the job seriously, two hours at a time.

import { INK } from '/page/kit/base.js';
import { LINE, at, ink, letters, paint, pen } from '/page/cole/ink.js';
import { glove, limb } from '/page/burn/sun.js';

const shades = (c, x, y, k = 1) => at(c, x, y, { k }, () => { ink(c, 'M-62,-14 L62,-14 L58,16 C50,30 18,30 10,8 L-10,8 C-18,30 -50,30 -58,16 Z', { fill: '#15181D', line: 5 }); pen(c, 'M-44,-4 L-34,12 M22,-4 L32,12', 5, '#6F7A89'); });
const bow = (c, x, y, k = 1) => at(c, x, y, { k }, () => ink(c, 'M0,-7 L-36,-22 L-36,22 L0,7 L36,22 L36,-22 Z', { fill: '#15181D', line: 5 }));
const CLOUD = 'M-262,96 C-338,92 -346,-14 -266,-28 C-282,-108 -186,-152 -128,-104 C-100,-184 24,-196 66,-116 C122,-166 226,-134 226,-50 C310,-52 332,66 258,96 C200,116 -210,116 -262,96 Z';
/** The cloud, about 600 wide around (x, y). guard: arms crossed. phone: it scrolls, p 0 to 1 looks down at it. */
export function cloud(c, x, y, k, { t = 0, phone = 0, rot = 0, puff = 0 } = {}) {
  at(c, x, y, { kx: k * (1 + puff), ky: k * (1 - puff), rot }, () => {
    ink(c, CLOUD, { fill: '#C3CDDB', line: 8 / k, inside: () => { paint(c, 'M-360,40 C-260,110 -60,60 40,86 C140,108 260,70 340,20 L340,140 L-360,140 Z', '#94A2B6'); paint(c, 'M-80,-120 C-40,-172 20,-168 44,-120 C10,-142 -40,-142 -80,-120 Z M100,-112 C140,-138 196,-118 202,-72 C178,-106 140,-118 100,-112 Z', '#E8EDF4'); } });
    at(c, 0, 14 * phone, { rot: 0.05 * phone }, () => {
      pen(c, 'M76,-44 C108,-40 96,-20 112,-10 C98,-2 114,10 100,26', 6, '#15181D');
      shades(c, 0, -46, 1.16);
      pen(c, phone > 0.5 ? 'M-14,6 Q6,14 24,2' : 'M-24,8 L24,8', 8);
    });
    at(c, -190, 38, { rot: -0.05 }, () => { ink(c, 'M-76,-24 H76 V24 H-76 Z', { fill: '#15181D', line: 5 }); letters(c, 'SECURITY', 0, 0, 38, '#FFD233'); });
    bow(c, 0, 48, 0.9);
    if (phone < 0.5) { limb(c, [[-150, 74], [-70, 128], [66, 78]], '#AAB6C8', 26); limb(c, [[150, 74], [70, 128], [-66, 78]], '#AAB6C8', 26); glove(c, 78, 76, 23); glove(c, -78, 76, 23); }
    else {
      limb(c, [[210, 66], [206, 130], [130, 84]], '#AAB6C8', 24);
      at(c, 112, 44, { rot: 0.18 }, () => { ink(c, 'M-34,-56 H34 Q42,-56 42,-48 V48 Q42,56 34,56 H-34 Q-42,56 -42,48 V-48 Q-42,-56 -34,-56 Z', { fill: '#15181D', line: 5 }); for (const s of [-1, 1]) { c.fillStyle = '#3B4452'; c.beginPath(); c.arc(-16, -36, 11, 0, 7); c.fill(); } });
      glove(c, 122, 92, 23);
    }
  });
}
const WHITE = '#FFFFFF', BLUE = '#1F9BE0', BLUE2 = '#1476B4';
const TUBE = 'M-116,-470 H116 L122,-436 C132,-300 116,-160 96,-92 H-96 C-116,-160 -132,-300 -122,-436 Z';
/** The tube: standing on its cap at (x, y), 470 tall. mood: guard (arms crossed) | stop (one hand up, to the left) | tired (squeezed flat).
 *  hold(c): draws a thing in its raised left hand. */
export function tube(c, x, y, k, { mood = 'guard', t = 0, rot = 0, sq = 0, hold = null, nod = 0 } = {}) {
  const tired = mood === 'tired';
  at(c, x, y, { kx: k * (1 + sq), ky: k * (1 - sq) * (tired ? 0.86 : 1), rot }, () => {
    ink(c, 'M-84,-104 H84 L78,-4 H-78 Z', { fill: '#26305F', line: 8, inside: () => { paint(c, 'M-90,-110 H-34 L-34,10 H-90 Z', '#1A2147'); for (let i = -60; i < 90; i += 24) paint(c, `M${i},-100 h6 v100 h-6 Z`, '#1A2147'); } });
    if (hold || mood === 'stop') { limb(c, [[-112, -250], [-176, -230], [-196, -300]], BLUE, 26); }
    const d = tired ? 'M-128,-452 L-60,-470 L10,-448 L70,-474 L128,-452 L104,-400 C150,-340 84,-300 128,-240 C100,-200 112,-130 92,-92 H-92 C-112,-140 -96,-190 -126,-236 C-88,-300 -148,-340 -104,-400 Z' : TUBE;
    ink(c, d, { fill: WHITE, line: 8, inside: () => {
      paint(c, 'M-150,-480 H150 V-262 H-150 Z', BLUE);
      paint(c, 'M-150,-480 H-74 C-96,-380 -92,-320 -84,-262 H-150 Z', BLUE2);
      paint(c, 'M-150,-262 H-84 C-80,-200 -74,-140 -70,-80 H-150 Z', '#CBD6E4');
      paint(c, 'M-150,-480 H150 V-448 H-150 Z', '#FFD233');
    } });
    at(c, 0, -352 + 8 * nod, {}, () => {
      if (tired) {
        for (const m of [-1, 1]) { pen(c, new Path2D(`M${m * 36 - 20},-22 Q${m * 36},${-6} ${m * 36 + 20},-22`), 8); pen(c, new Path2D(`M${m * 36 - 14},4 Q${m * 36},12 ${m * 36 + 14},4`), 5, BLUE2); }
        at(c, 6, 26, { rot: 0.16 }, () => shades(c, 0, 0, 0.8));
      } else {
        pen(c, 'M80,-30 C112,-26 100,-6 116,4 C102,12 118,24 104,42', 6, '#15181D');
        shades(c, 0, -28, 1.25);
        pen(c, 'M-22,28 L22,24', 9);
      }
    });
    if (!tired) bow(c, 0, -276, 0.86);
    at(c, 0, 0, { rot: tired ? 0.03 : 0 }, () => { letters(c, 'SPF', 0, -222, 66, INK); letters(c, '30+', 0, -152, 92, '#E5322D'); });
    if (mood === 'guard') { for (const m of [-1, 1]) { limb(c, [[m * 118, -282], [m * 182, -210], [m * 116, -170]], BLUE, 26); glove(c, m * 112, -166, 24); } }
    else if (tired) for (const m of [-1, 1]) { limb(c, [[m * 118, -262], [m * 150, -190], [m * 146, -110]], BLUE, 24); glove(c, m * 146, -100, 22); }
    else {
      limb(c, [[118, -282], [182, -210], [116, -170]], BLUE, 26); glove(c, 112, -166, 24);
      if (hold) at(c, -198, -310, {}, () => { hold(c); glove(c, 0, 0, 25); });
      else at(c, -200, -330, { rot: -0.1 }, () => { ink(c, 'M-34,30 C-44,-4 -40,-50 -30,-52 C-20,-54 -20,-20 -18,-20 C-16,-60 -14,-74 -4,-74 C8,-74 6,-26 8,-24 C12,-50 14,-66 24,-64 C34,-62 26,-16 28,-14 C34,-30 44,-34 48,-24 C48,0 40,34 20,44 Z', { fill: WHITE, line: 7 }); });
    }
  });
}
/** A velvet rope between two brass posts, their feet at y. */
export function rope(c, x0, x1, y, sag = 60, jig = 0) {
  const mid = (x0 + x1) / 2, d = new Path2D(`M${x0},${y - 176} Q${mid},${y - 176 + sag * 2 + jig} ${x1},${y - 176}`);
  pen(c, d, 32); pen(c, d, 20, '#D81F45');
  for (const x of [x0, x1]) at(c, x, y, {}, () => { ink(c, 'M-34,0 C-34,-22 34,-22 34,0 Z', { fill: '#E0A21C', line: 7 }); ink(c, 'M-9,-14 V-186 H9 V-14 Z', { fill: '#FFCB45', line: 7, inside: () => paint(c, 'M-12,-200 H-2 V0 H-12 Z', '#C98A12') }); ink(c, 'M-19,-196 a19,19 0 1,0 38,0 a19,19 0 1,0 -38,0 Z', { fill: '#FFCB45', line: 7 }); });
}
/** The door's clock: a board that flips to the next shift. flip 0 to 1. */
export function shift(c, x, y, k, time, flip = 1, rot = 0) {
  at(c, x, y, { k, rot }, () => {
    ink(c, 'M-170,-120 Q-170,-142 -148,-142 H148 Q170,-142 170,-120 V104 Q170,126 148,126 H-148 Q-170,126 -170,104 Z', { fill: '#1B2230', line: 9, inside: () => { paint(c, 'M-180,-150 H180 V-66 H-180 Z', '#E5322D'); paint(c, 'M-180,30 H180 V140 H-180 Z', 'rgba(0, 0, 0, 0.25)'); } });
    letters(c, 'NEW SHIFT', 0, -102, 58, '#FFFFFF');
    at(c, 0, 30, { kx: 1, ky: Math.max(0.05, flip) }, () => letters(c, time, 0, 0, 132, '#FFD233', { maxW: 300 }));
  });
}
export { LINE };
