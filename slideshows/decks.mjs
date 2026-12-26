// The words and the layout of the five slideshows. The sources of every fact are in each slideshow's script.md.
import { INK, SOFT, Slide } from './kit.mjs';

// Shared slides ---------------------------------------------------------------------------------------------------------------------
// One object on the left, its name and one reason on the right.
function row(s, y, picture, title, why, step, { size = 270, turn = 0, titleSize = 72 } = {}) {
  s.pic(picture, 225, y, size, size, { step, turn });
  const lines = title.split('\n').length, gap = titleSize * 1.04;
  const top = y - 26 - (lines - 1) * gap / 2;
  const end = s.text(title, 400, top, titleSize, { align: 'left', step, lead: 1.04 });
  s.text(why, 402, end + 63, 44, { weight: 'Regular', color: SOFT, align: 'left', step, max: 550, lead: 1.2 });
}
function rows(s, list, { from = 720, gap = 345, step = 1, ...o } = {}) { list.forEach((r, i) => row(s, from + i * gap, r[0], r[1], r[2], step + i, { ...o, ...r[3] })); return s; }

// The last slide of all five: the hook, the statue working out, the app's own workout screen, and where to get it.
function last(hook, { screen = 'workout', size = 112 } = {}) {
  const s = new Slide({ hold: 1.2 });
  s.text(hook, 540, 350, size, { step: 0, lead: 1.05 });
  s.pic('statue-sweatband', 345, 960, 540, 700, { step: 1, float: 7 });
  s.phone(screen, 765, 945, 720, 4, 2);
  s.icon(190, 1395, 150, 3);
  s.text('FaceRep', 375, 1462, 92, { weight: 'Medium', align: 'left', step: 3 });
  s.text('face workouts, on the App Store', 378, 1528, 42, { weight: 'Regular', color: SOFT, align: 'left', step: 3 });
  return s;
}

// 1 ---------------------------------------------------------------------------------------------------------------------------------
function tier(letter, title, list) {
  const s = new Slide();
  s.tile(letter, 110, 290, 190, 0);
  s.text(`${letter} tier`, 345, 385, 104, { align: 'left', step: 0 });
  s.text(title, 349, 454, 45, { weight: 'Regular', color: SOFT, align: 'left', step: 0 });
  return rows(s, list, { from: 690, gap: 335 });
}
function tierList() {
  const cover = new Slide({ cover: true });
  cover.text('tier list of', 540, 385, 150);
  cover.pic('statue-sunglasses', 540, 800, 700, 720, { float: 7 });
  cover.text('Looksmaxxing', 540, 1320, 146);
  cover.text('things', 540, 1452, 122);
  cover.text('from studies and skin doctors', 540, 1548, 46, { weight: 'Regular', color: SOFT });

  const full = new Slide({ hold: 1.4 });
  full.text('the full list', 540, 345, 112, { step: 0 });
  const ranks = [['S', ['sunscreen', 'sleep', 'dumbbell'], ['sunscreen', 'sleep', 'working out']], ['A', ['cream', 'foamwash', 'fruit'], ['moisturizer', 'gentle wash', 'fruit, veggies']],
    ['B', ['ice', 'guasha', 'gummies'], ['ice', 'gua sha', 'skin vitamins']], ['F', ['nose-pimple', 'tanning', 'brush'], ['popping', 'tanning', 'scrubbing']]];
  ranks.forEach(([t, pics, names], i) => {
    const y = 420 + i * 262; full.tile(t, 80, y, 200, 1 + i);
    pics.forEach((p, k) => { const x = 405 + k * 225; full.pic(p, x, y + 82, 190, 158, { step: 1 + i }); full.text(names[k], x, y + 206, 35, { weight: 'Regular', step: 1 + i }); });
  });
  full.text('save it for later', 540, 1535, 46, { weight: 'Regular', color: SOFT, step: 5 });

  return [cover,
    tier('S', 'do these first', [
      ['sunscreen', 'sunscreen', '24% less skin aging in a 4-year study'],
      ['sleep', 'sleep', 'the same faces were rated a bit lower after a night without it'],
      ['dumbbell', 'working out', 'good for all of you, and maybe for your skin too']]),
    tier('A', 'worth doing every day', [
      ['cream', 'moisturizer', 'holds water in your skin'],
      ['foamwash', 'a gentle wash', 'morning, night and after you sweat'],
      ['fruit', 'fruit and veggies', 'changed skin color in 6 weeks in a small study']]),
    tier('B', 'nice, but don’t expect much', [
      ['ice', 'ice', 'less puffy for a while. wrap it in a cloth first'],
      ['guasha', 'gua sha', 'feels good. not enough good research yet'],
      ['gummies', 'skin vitamins', 'may do nothing if you already eat well']]),
    tier('F', 'makes it worse', [
      ['nose-pimple', 'popping pimples', 'pushes it deeper and can leave a scar'],
      ['tanning', 'tanning', 'wrinkles show up years earlier'],
      ['brush', 'scrubbing hard', 'irritates your skin']]),
    full,
    last('one thing isn’t\non this list')];
}

// 2 ---------------------------------------------------------------------------------------------------------------------------------
// The iceberg stands at the top with only this slide's part lit.
function depth(n, title, who, list) {
  const s = new Slide(), x = 205, y = 425, h = 330;
  s.pic('iceberg', x, y, 220, h, { step: 0, alpha: 0.28 });
  const zones = [[0, 0.185], [0.185, 0.45], [0.45, 0.72], [0.72, 1]], [a, b] = zones[n - 1];
  s.shape(0, x - 110, y - h / 2, 220, h, (c) => { c.beginPath(); c.rect(x - 110, y - h / 2 + a * h, 220, (b - a) * h); c.clip(); berg.ops[0].draw(c, Infinity); });
  s.arrow(345, y - h / 2 + (a + b) / 2 * h, 262, y - h / 2 + (a + b) / 2 * h, 0, 0);
  s.text(title, 390, 410, 112, { align: 'left', step: 0 });
  s.text(who, 394, 480, 45, { weight: 'Regular', color: SOFT, align: 'left', step: 0 });
  return rows(s, list, { from: 745, gap: 325, size: 255 });
}
const berg = new Slide(); berg.pic('iceberg', 205, 425, 220, 330);
function iceberg() {
  const cover = new Slide({ cover: true });
  cover.text('iceberg of', 540, 375, 150);
  cover.pic('iceberg', 540, 885, 640, 940, { float: 7 });
  cover.text('Acne things', 540, 1490, 172);

  const plan = new Slide({ hold: 0.8 });
  plan.text('so what do you do?', 540, 345, 104, { step: 0 });
  plan.pic('nose-pimple', 540, 870, 380, 470, { step: 0, float: 6 });
  [['foam-fingers', 'wash gently,\ntwice a day', 210, 560], ['calendar', 'one treatment,\n6 to 8 weeks', 870, 560], ['pillowcases', 'clean\npillowcase', 210, 1050], ['hand-stop', 'hands off', 870, 1050]].forEach(([p, t, x, y], i) => {
    plan.pic(p, x, y, 230, 230, { step: 1 + i }); plan.text(t, x, y + 175, 46, { weight: 'Regular', step: 1 + i, lead: 1.14 });
  });
  plan.text('still there after that?\nsee a skin doctor', 540, 1440, 62, { step: 5, lead: 1.16 });

  return [cover,
    depth(1, 'the tip', 'everyone knows this', [
      ['nose-pimple', 'don’t pop it', 'it pushes the stuff deeper'],
      ['towel', 'wash off sweat', 'then pat your face, don’t rub it'],
      ['makeup-pad', 'makeup off at night', 'sleeping in it can cause acne', { titleSize: 64 }]]),
    depth(2, 'under water', 'some people know this', [
      ['steelwool', 'don’t scrub', 'it irritates skin, and acne can flare up'],
      ['cap', 'wash your cap', 'and your pillowcase. hair products leave oil on them'],
      ['dry', 'don’t dry it out', 'it irritates your skin, and that can make acne worse']]),
    depth(3, 'deep', 'few people know this', [
      ['hairwax', 'it can be your hair', 'oil from hair products can clog your forehead', { titleSize: 64 }],
      ['helmet', 'or your chin strap', 'heat, sweat and rubbing cause their own kind of acne', { titleSize: 64 }],
      ['milk', 'maybe milk', 'some studies link cow’s milk to acne. no one is sure why']]),
    depth(4, 'the bottom', 'nobody tells you this', [
      ['magnifier', 'it isn’t dirt', 'blackheads are oil and dead skin'],
      ['hourglass', 'it needs 6 to 8 weeks', 'one treatment, not a new one every week', { titleSize: 60 }],
      ['family', 'it can run in families', 'so stop blaming yourself', { titleSize: 60 }]]),
    plan,
    last('under all that skin\nthere’s muscle')];
}

// 3 ---------------------------------------------------------------------------------------------------------------------------------
function lie(n, wrong, wrongPic, right, why, rightPic) {
  const s = new Slide();
  s.pic(wrongPic, 540, 480, 420, 330, { step: 0 }); s.mark(false, 745, 350, 46, 0);
  s.text(`lie ${n}`, 540, 725, 44, { weight: 'Medium', color: '#E5352B', step: 0 });
  const low = s.text(`“${wrong}”`, 540, 812, 88, { step: 0, max: 840, lead: 1.04 });
  s.line(low > 850 ? 958 : 905, 1);
  s.pic(rightPic, 540, 1150, 420, 310, { step: 1 }); s.mark(true, 745, 1030, 46, 1);
  const end = s.text(right, 540, 1398, 90, { step: 1, max: 860 });
  s.text(why, 540, end + 68, 46, { weight: 'Regular', color: SOFT, step: 2, max: 780, lead: 1.2 });
  return s;
}
function lies() {
  const cover = new Slide({ cover: true });
  cover.text('Skincare lies', 540, 375, 150);
  cover.pic('statue-toothpaste', 540, 665, 600, 500, { float: 6 });
  cover.text('vs', 540, 985, 92);
  cover.pic('statue-doctor', 540, 1235, 600, 440, { float: -6 });
  cover.text('what skin doctors say', 540, 1555, 98);
  return [cover,
    lie(1, 'scrub it until it’s clean', 'brush', 'fingertips only', 'even a washcloth can irritate your face', 'foam-fingers'),
    lie(2, 'toothpaste dries out pimples', 'toothpaste', 'it’s made for teeth', 'it can burn and redden skin. use a spot treatment made for skin', 'moisturizer'),
    lie(3, 'it’s cloudy, skip sunscreen', 'cloud', 'up to 80% of UV', 'still gets through the clouds', 'sunscreen'),
    lie(4, 'SPF 100 lasts all day', 'yellowsunscreen', 'every 2 hours outside', 'high SPF lasts as long as low SPF', 'clock'),
    lie(5, 'one week in: it doesn’t work', 'hourglass', 'give it 6 weeks', 'most products need at least that long', 'calendar'),
    lieLast()];
}
function lieLast() {
  const s = new Slide({ hold: 1.2 });
  s.text('lie 6', 540, 300, 50, { weight: 'Medium', color: '#E5352B', step: 0 }); s.mark(false, 640, 284, 26, 0);
  s.text('“there’s no workout\nfor your face”', 540, 400, 100, { step: 0, lead: 1.05 });
  s.pic('statue-sweatband', 345, 960, 540, 700, { step: 1, float: 7 }); s.phone('workout', 765, 960, 700, 4, 2);
  s.icon(190, 1395, 150, 3); s.text('FaceRep', 375, 1462, 92, { weight: 'Medium', align: 'left', step: 3 });
  s.text('face workouts, on the App Store', 378, 1528, 42, { weight: 'Regular', color: SOFT, align: 'left', step: 3 });
  return s;
}

// 4 ---------------------------------------------------------------------------------------------------------------------------------
function shiny() {
  const cover = new Slide({ cover: true });
  cover.text('why is your face', 540, 375, 124);
  cover.pic('statue-shiny', 540, 805, 700, 760);
  [[569, 560, 66], [629, 680, 40], [573, 803, 38], [609, 1031, 32]].forEach(([x, y, z], i) => cover.glint(x, y, z, 0, i * 1.7));
  cover.text('SHINY', 540, 1362, 200);
  cover.text('by noon?', 540, 1505, 124);

  const why = new Slide();
  why.text('WHY it happens', 540, 350, 118, { step: 0 });
  [['family', 'your family', 'you can inherit oily skin', 300, 610], ['heat', 'hot weather', 'more heat, more oil', 762, 610], ['kettle', 'stress', 'it can tell your skin\nto make more oil', 300, 1165], ['harshwash', 'harsh face wash', 'the part you can\nchange today', 762, 1165]].forEach(([p, t, w, x, y], i) => {
    why.pic(p, x, y, 330, 300, { step: 1 + i }); why.text(t, x, y + 225, 62, { step: 1 + i }); why.text(w, x, y + 283, 39, { weight: 'Regular', color: SOFT, step: 1 + i, lead: 1.2 });
  });

  const trap = new Slide({ hold: 0.6 });
  trap.text('the trap', 540, 350, 124, { step: 0 });
  trap.pic('harshwash', 540, 580, 300, 300, { step: 1 }); trap.text('you strip it dry', 540, 790, 54, { step: 1 });
  trap.arrow(715, 600, 850, 830, -0.28, 2); trap.pic('dry', 815, 1010, 330, 290, { step: 2 }); trap.text('skin gets irritated', 785, 1212, 53, { step: 2 });
  trap.arrow(670, 1265, 420, 1265, -0.22, 3); trap.pic('statue-shiny', 265, 1005, 330, 330, { step: 3 }); trap.text('it makes more oil', 270, 1212, 54, { step: 3 });
  trap.arrow(230, 815, 365, 600, -0.28, 4);
  trap.text('so you wash harder.\nand it starts again', 540, 1435, 66, { step: 4, lead: 1.14 });

  const part = (title, sub, list) => { const s = new Slide(); s.text(title, 540, 355, 124, { step: 0 }); s.text(sub, 540, 432, 46, { weight: 'Regular', color: SOFT, step: 0 }); return rows(s, list, { from: 665, gap: 345 }); };
  const noon = new Slide({ hold: 0.4 });
  noon.text('at noon', 540, 355, 124, { step: 0 });
  noon.pic('blot-forehead', 540, 800, 760, 720, { step: 1, float: 6 });
  noon.text('press. don’t rub', 540, 1308, 118, { step: 2 });
  noon.text('hold blotting paper on for a few seconds.\nrubbing only spreads the oil', 540, 1392, 46, { weight: 'Regular', color: SOFT, step: 3, lead: 1.24 });

  return [cover, why, trap,
    part('in the morning', 'three things, that’s it', [
      ['foamwash', 'a gentle wash', 'foaming is fine. harsh is not'],
      ['moisturizer', 'yes, moisturizer', 'oily skin needs it too. pick an oil-free one'],
      ['sunscreen', 'sunscreen', 'SPF 30 or more, without fragrance or oils']]),
    noon,
    part('at night', 'and one tip for the store', [
      ['makeup-pad', 'makeup off', 'every night'],
      ['cleanser', 'wash once more', 'twice a day is enough, plus after a workout'],
      ['magnifier', 'read the label', '“noncomedogenic” means it won’t clog your pores']]),
    last('shine: handled.\nnow the muscles')];
}

// 5 ---------------------------------------------------------------------------------------------------------------------------------
function bathroom() {
  const cover = new Slide({ cover: true });
  cover.text('6 things in your\nbathroom', 540, 365, 124, { lead: 1.0 });
  cover.pic('statue-shower', 540, 920, 560, 760, { float: 7 });
  [['razor', 150, 650, 170, 230, -12], ['soap', 912, 640, 200, 180, 0], ['meshsponge', 150, 930, 190, 200, 0], ['sugarscrub', 930, 910, 190, 210, 0], ['oldsunscreen', 160, 1225, 160, 240, 0], ['toner', 890, 1200, 150, 240, 0]].forEach(([p, x, y, w, h, turn]) => cover.pic(p, x, y, w, h, { turn }));
  cover.text('messing with your face', 540, 1475, 93);

  const pair = (n, a, b) => {
    const s = new Slide();
    [a, b].forEach(([p, t, w, turn = 0], i) => {
      const y = 480 + i * 660;
      s.pic(p, 540, y, 420, 350, { step: i * 2, turn }); s.mark(false, 760, y - 125, 46, i * 2);
      s.text(`${n + i}. ${t}`, 540, y + 285, 92, { step: i * 2 });
      s.text(w, 540, y + 358, 45, { weight: 'Regular', color: SOFT, step: i * 2 + 1, max: 800, lead: 1.22 });
    });
    return s;
  };
  const keep = new Slide();
  keep.text('these 3 can stay', 540, 355, 118, { step: 0 });
  keep.text('the simple routine skin doctors suggest', 540, 432, 44, { weight: 'Regular', color: SOFT, step: 0 });
  rows(keep, [['cleanser', '1. gentle cleanser', 'twice a day, and after you sweat', { titleSize: 62 }], ['moisturizer', '2. moisturizer', 'on damp skin, right after washing'], ['yellowsunscreen', '3. sunscreen', 'SPF 30 or more, every 2 hours outside']], { from: 665, gap: 345 });
  return [cover,
    pair(1, ['razor', 'the old razor', 'new blade after 5 to 7 shaves, and don’t store it in the shower', -38], ['soap', 'bar soap', 'fine for hands. it can dry out your face']),
    pair(3, ['meshsponge', 'the mesh sponge', 'keep it off your face. use your fingertips'], ['sugarscrub', 'sugar scrub', 'the grains can make tiny tears in your skin']),
    pair(5, ['oldsunscreen', 'old sunscreen', 'past its date? toss it.\nno date? toss it after 3 years'], ['toner', 'alcohol toner', 'it dries you out, and acne can look worse']),
    keep,
    last('oh, and keep\nthe mirror', { screen: 'workout-mirror' })];
}

export const DECKS = [
  { id: '01-looksmaxxing-tier-list', title: 'tier list of Looksmaxxing things', make: tierList },
  { id: '02-acne-iceberg', title: 'iceberg of Acne things', make: iceberg },
  { id: '03-skincare-lies', title: 'Skincare lies vs what skin doctors say', make: lies },
  { id: '04-shiny-by-noon', title: 'why is your face SHINY by noon?', make: shiny },
  { id: '05-bathroom', title: '6 things in your bathroom messing with your face', make: bathroom },
];
