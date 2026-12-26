// The other people. All grown-ups, all different; none of them is a villain, they just look away.
import { cloth } from './hoodie.js';
import { knit, once } from './skin.js';

const person = ({ f, ...o }) => ({ matte: 0.12, lidMix: 0.26, blush: '#C96A58', lip: '#B8685C', lash: '#1E1210', iris: 0.59, chub: 0.2, rosy: 0.2, shine: 0.7, freckles: 0, big: 0.95, neckLong: -2.6, hairs: 26000, aim: 0.09, ...o,
  f: { w: 0.94, eyeR: 2.80, eyeX: 3.62, eyeZ: -6.30, corner: 0.98, jawW: 5.5, jawR: 1.6, chinW: 1.4, chinY: -9.8, mouthW: 2.1, mouthY: -6.6, lipLow: 1.1, browY: -0.45, browArch: 0.35, neck: 4.6, lidUp: 0.46, lidLow: 0.38, tilt: 0.10, hollow: 0.2, ...f } });
const woman = ({ f, ...o }) => person({ lashes: 0.16, gloss: 0.34, big: 0.84, short: 3, handSize: 0.9, ...o, f: { w: 0.91, eyeR: 2.92, jawW: 5.0, jawR: 1.45, chinW: 1.05, chinY: -9.6, noseW: 0.82, bridge: 0.62, lipUp: 1.25, lipLow: 1.4, mouthW: 1.95, browThick: 0.62, browArch: 0.55, browY: -0.25, neck: 3.9, ridge: 0.7, tilt: 0.15, ...f } });
const pants = (a, b) => knit(a, b, { scale: 2.4, bump: 0.16, sheen: 0.25 });
export const ANNA = woman({ name: 'anna', skin: '#E3AF8B', lip: '#A8483F', eyes: ['#6A4626', '#2A170A'], hair: ['#4A3026', '#1A0F0B'], cut: 'bob' });
export const MARK = person({ name: 'mark', skin: '#8F5B3E', blush: '#8E3F2C', lip: '#7E4438', eyes: ['#5A3820', '#201007'], hair: ['#2A201C', '#0E0A08'], cut: 'buzz', shine: 0.4, f: { noseW: 1.12, lipUp: 1.2, lipLow: 1.35, jawW: 5.8, chinW: 1.7, browThick: 1.0 } });
export const TESS = woman({ name: 'tess', skin: '#EDBFA0', lip: '#BC5652', eyes: ['#6E9C86', '#24483A'], hair: ['#B58A52', '#6E4A26'], cut: 'long', f: { w: 0.90 } });
export const JAY = person({ name: 'jay', skin: '#D9A47A', eyes: ['#5A3A25', '#1A0D07'], hair: ['#2E2420', '#120C0A'], cut: 'crop', f: { jawW: 5.6, noseW: 1.0 } });
export const ROSA = woman({ name: 'rosa', skin: '#B97E56', blush: '#A8503C', lip: '#8E3A34', eyes: ['#4E3018', '#1C0E06'], hair: ['#3A2820', '#140C09'], cut: 'curls' });
export const BEN = person({ name: 'ben', skin: '#EBBB9B', blush: '#D0705C', eyes: ['#7C9DB2', '#2E4C60'], hair: ['#9A5C34', '#4E2814'], cut: 'sweep', chub: 0.35, f: { jawW: 5.8, chinW: 1.8, noseW: 1.05 } });
export const MIA = woman({ name: 'mia', skin: '#DFA680', lip: '#B4463F', eyes: ['#7A5A34', '#33200E'], hair: ['#7A4028', '#351A0F'], cut: 'pulled', bun: true });
export const WALTER = person({ name: 'walter', skin: '#E3B69A', eyes: ['#7E93A6', '#3A4C5C'], hair: ['#C2BFB8', '#77736C'], cut: 'back', shine: 0.35, chub: 0.5, tired: 0.25, f: { noseW: 1.15, noseL: 0.2, lidUp: 0.40, browThick: 1.2, lipUp: 0.8, lipLow: 0.9 } });
export const OMAR = person({ name: 'omar', skin: '#B37B55', blush: '#A24E3C', lip: '#8E5244', eyes: ['#4A2E1A', '#180C06'], hair: ['#2A1E1A', '#0E0807'], cut: 'waves', shade: 0.8, f: { browThick: 1.2 } });
/** The guy in the last scene: he sits the way Leo sat. */
export const SAM = person({ name: 'sam', skin: '#A66E49', blush: '#94452F', lip: '#7E4838', eyes: ['#5A3820', '#1E0F07'], hair: ['#33251E', '#120B08'], cut: 'curls', glasses: true, chub: 0.45, iris: 0.62, big: 1.0, tired: 0.3, hairs: 36000, f: { lidUp: 0.44, tilt: 0.02 } });

export const wear = {
  coat: cloth('#B99868', '#94744C'), navy: cloth('#33455F', '#25344A'), mustard: cloth('#C9953A', '#9E7122'), brick: cloth('#A84E3A', '#7E3626'), teal: cloth('#3F7F86', '#2C5E66'), cream: cloth('#DACDB2', '#B8A888'), plum: cloth('#6E4A66', '#50334A'), grey: cloth('#7E858E', '#5E646E'), blue: cloth('#5878A6', '#41597E'), black: cloth('#34363C', '#222429'), rose: cloth('#B9707A', '#934F5A'),
};
for (const [n, c] of Object.entries(wear)) Object.assign(c, { collar: n === 'grey' || n === 'blue' ? 'hood' : 'round', cords: n === 'blue' });
export const dressed = (name, more) => once(`wear ${name} ${JSON.stringify(more ?? 0)}`, () => ({ ...wear[name], ...more }));
export const trousers = { black: pants('#2E3036', '#1E2026'), khaki: pants('#A78F68', '#866F4C'), denim: pants('#46597A', '#314058'), grey: pants('#6B6F78', '#4E525A') };
