// The words and the layout of the five slideshows. The sources of every fact are in each slideshow's script.md.
// Three slides each: 1 the cover, 2 the full list on one slide, 3 FaceRep.
import { RED, SOFT, Slide } from './kit.mjs';

// Slide 3 of all five: a line that follows from the list, the statue working out, the app's own workout screen, and where to get it.
// The line never says that face workouts help skin, or that skin doctors back them.
function app(hook, { screen = 'workout', size = 112 } = {}) {
  const s = new Slide({ hold: 1.2 });
  s.text(hook, 540, 350, size, { step: 0, lead: 1.05 });
  s.pic('statue-sweatband', 345, 960, 540, 700, { step: 1, float: 7 });
  s.phone(screen, 765, 945, 720, 4, 2);
  s.icon(190, 1395, 150, 3);
  s.text('FaceRep', 375, 1462, 92, { weight: 'Medium', align: 'left', step: 3 });
  s.text('face workouts, on the App Store', 378, 1528, 42, { weight: 'Regular', color: SOFT, align: 'left', step: 3 });
  return s;
}
// A small picture with a tiny label under it.
function item(s, picture, label, x, y, step, { size = 200, font = 42, gap = 0.5, turn = 0 } = {}) {
  s.pic(picture, x, y, size, size, { step, turn });
  return s.text(label, x, y + size * gap + font * 1.12, font, { weight: 'Regular', step, lead: 1.14 });
}

// 1 ---------------------------------------------------------------------------------------------------------------------------------
function tierList() {
  const cover = new Slide({ cover: true });
  cover.text('tier list of', 540, 385, 150);
  cover.pic('statue-sunglasses', 540, 800, 700, 720, { float: 7 });
  cover.text('Looksmaxxing', 540, 1335, 146);
  cover.text('things', 540, 1475, 130);

  const full = new Slide({ stay: 8.5 });
  full.text('the full list', 540, 345, 112, { step: 0 });
  const ranks = [['S', ['sunscreen', 'sleep', 'dumbbell'], ['sunscreen', 'sleep', 'working out']], ['A', ['cream', 'foamwash', 'fruit'], ['moisturizer', 'gentle wash', 'fruit, veggies']],
    ['B', ['ice', 'guasha', 'gummies'], ['ice', 'gua sha', 'skin vitamins']], ['F', ['nose-pimple', 'tanning', 'brush'], ['popping zits', 'tanning', 'scrubbing']]];
  ranks.forEach(([t, pics, names], i) => {
    const y = 420 + i * 272; full.tile(t, 75, y, 180, 1 + i);
    pics.forEach((p, k) => { const x = 372 + k * 232; full.pic(p, x, y + 82, 200, 164, { step: 1 + i }); full.text(names[k], x, y + 210, 38, { weight: 'Regular', step: 1 + i }); });
  });
  full.text('save it for later', 540, 1560, 46, { weight: 'Regular', color: SOFT, step: 5 });
  return [cover, full, app('one thing isn’t\non this list')];
}

// 2 ---------------------------------------------------------------------------------------------------------------------------------
function iceberg() {
  const cover = new Slide({ cover: true });
  cover.text('iceberg of', 540, 375, 150);
  cover.pic('iceberg', 540, 885, 640, 940, { float: 7 });
  cover.text('Acne things', 540, 1490, 172);

  const full = new Slide({ stay: 9.5 });                            // the deeper, the fewer people know it
  full.text('everyone knows this', 508, 325, 62, { step: 0 });
  full.pic('iceberg', 508, 885, 380, 1060, { step: 0 });
  [['nose-pimple', 'don’t pop it', 'towel', 'wash off sweat'], ['steelwool', 'don’t scrub', 'cap', 'wash your cap\nand pillowcase'],
    ['hairwax', 'hair products\ncan clog pores', 'helmet', 'chin straps\ncan cause it'], ['magnifier', 'blackheads\naren’t dirt', 'hourglass', 'give treatment\n6 to 8 weeks']].forEach(([a, la, b, lb], i) => {
    const y = 440 + i * 277; item(full, a, la, 200, y, 1 + i, { size: 160, font: 40 }); item(full, b, lb, 832, y, 1 + i, { size: 160, font: 40 });
  });
  full.text('nobody tells you this', 508, 1562, 62, { step: 4 });
  return [cover, full, app('under all that skin\nthere’s muscle')];
}

// 3 ---------------------------------------------------------------------------------------------------------------------------------
function lies() {
  const cover = new Slide({ cover: true });
  cover.text('Skincare lies', 540, 375, 150);
  cover.pic('statue-toothpaste', 540, 665, 600, 500, { float: 6 });
  cover.text('vs', 540, 985, 92);
  cover.pic('statue-doctor', 540, 1235, 600, 440, { float: -6 });
  cover.text('what skin doctors say', 540, 1555, 98);

  const full = new Slide({ stay: 10 });
  full.mark(false, 175, 318, 34, 0); full.text('lie', 270, 345, 96, { step: 0 });
  full.mark(true, 640, 318, 34, 0); full.text('truth', 785, 345, 96, { step: 0 });
  [['brush', 'scrub it clean', 'foam-fingers', 'fingertips only'], ['toothpaste', 'toothpaste on pimples', 'moisturizer', 'a real spot treatment'],
    ['cloud', 'cloudy? skip sunscreen', 'sunscreen', 'UV still gets through'], ['yellowsunscreen', 'SPF 100 lasts all day', 'clock', 'every 2 hours outside'],
    ['hourglass', 'one week, no results', 'calendar', 'give it 6 weeks']].forEach(([a, la, b, lb], i) => {
    const y = 465 + i * 240; item(full, a, la, 270, y, 1 + i, { size: 150, font: 41 }); full.arrow(480, y, 580, y, 0, 1 + i); item(full, b, lb, 762, y, 1 + i, { size: 150, font: 41 });
  });
  return [cover, full, app('enough lies.\ntime for reps')];
}

// 4 ---------------------------------------------------------------------------------------------------------------------------------
function shiny() {
  const cover = new Slide({ cover: true });
  cover.text('why is your face', 540, 375, 124);
  cover.pic('statue-shiny', 540, 805, 700, 760);
  [[569, 560, 66], [629, 680, 40], [573, 803, 38], [609, 1031, 32]].forEach(([x, y, z], i) => cover.glint(x, y, z, 0, i * 1.7));
  cover.text('SHINY', 540, 1362, 200);
  cover.text('by noon?', 540, 1505, 124);

  const full = new Slide({ stay: 10 });
  full.text('why', 540, 345, 104, { step: 0 });
  [['family', 'family'], ['heat', 'heat'], ['kettle', 'stress'], ['harshwash', 'harsh face wash']].forEach(([p, t], i) => item(full, p, t, [170, 395, 620, 860][i], 475, 1, { size: 165 }));
  full.line(665, 2);
  full.text('the fix', 540, 780, 104, { step: 2 });
  [['foamwash', 'a gentle wash,\ntwice a day'], ['moisturizer', 'oil-free\nmoisturizer'], ['sunscreen', 'sunscreen\nevery day'], ['blot-forehead', 'blot it,\ndon’t rub'], ['makeup-pad', 'makeup off\nat night'], ['hand-stop', 'hands off\nyour face']]
    .forEach(([p, t], i) => item(full, p, t, [205, 510, 815][i % 3], 925 + Math.floor(i / 3) * 370, 3 + Math.floor(i / 3), { size: 205 }));
  return [cover, full, app('shine: handled.\nnow the muscles')];
}

// 5 ---------------------------------------------------------------------------------------------------------------------------------
function bathroom() {
  const cover = new Slide({ cover: true });
  cover.text('6 things in your\nbathroom', 540, 365, 124, { lead: 1.0 });
  cover.pic('statue-shower', 540, 920, 560, 760, { float: 7 });
  [['razor', 150, 650, 170, 230, -12], ['soap', 912, 640, 200, 180, 0], ['meshsponge', 150, 930, 190, 200, 0], ['sugarscrub', 930, 910, 190, 210, 0], ['oldsunscreen', 160, 1225, 160, 240, 0], ['toner', 890, 1200, 150, 240, 0]].forEach(([p, x, y, w, h, turn]) => cover.pic(p, x, y, w, h, { turn }));
  cover.text('messing with your face', 540, 1475, 93);

  const full = new Slide({ stay: 10 });
  [['razor', 'old razor', 'new blade after\n5 to 7 shaves', -38], ['soap', 'bar soap', 'it can dry out\nyour face'], ['meshsponge', 'mesh sponge', 'use your\nfingertips instead'], ['sugarscrub', 'sugar scrub', 'it can make tiny\ntears in your skin'],
    ['oldsunscreen', 'old sunscreen', 'past its date?\ntoss it'], ['toner', 'alcohol toner', 'it can make acne\nlook worse']].forEach(([p, t, w, turn = 0], i) => {
    const x = i % 2 ? 745 : 295, y = 375 + Math.floor(i / 2) * 440;
    full.pic(p, x, y, 250, 220, { step: i, turn }); full.text(`${i + 1}`, x - 185, y - 45, 60, { color: RED, weight: 'Medium', step: i, count: false });
    full.text(t, x, y + 175, 62, { step: i }); full.text(w, x, y + 230, 41, { weight: 'Regular', color: SOFT, step: i, lead: 1.16 });
  });
  return [cover, full, app('oh, and keep\nthe mirror', { screen: 'workout-mirror' })];
}

export const DECKS = [
  { id: '01-looksmaxxing-tier-list', title: 'tier list of Looksmaxxing things', make: tierList },
  { id: '02-acne-iceberg', title: 'iceberg of Acne things', make: iceberg },
  { id: '03-skincare-lies', title: 'Skincare lies vs what skin doctors say', make: lies },
  { id: '04-shiny-by-noon', title: 'why is your face SHINY by noon?', make: shiny },
  { id: '05-bathroom', title: '6 things in your bathroom messing with your face', make: bathroom },
];
