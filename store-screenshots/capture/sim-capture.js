// Takes FaceRep's store screens in the iOS Simulator (docs/screenshots.md §4), in every language, without a tap: the
// demo data from sim-seed.js goes into the app's database, deep links open the screens, and two Simulator-only links
// do the rest (scan?start=1 starts the face scan, coach?q=…&send=1 sends a Coach question). The Simulator has no camera:
// camera.js's stand-in pictures go into the app's Documents/SimulatorCamera/, where only a Simulator build looks.
// Output: sim/<lang>/<screen>.png and the boxes of the lifted cards in sim/<lang>/regions.json (points).
// Usage: node sim-capture.js [lang …] [--only today,scan,…] [--device <udid>]
//        node sim-capture.js [lang …] --regions   (only measures the cards again from the saved screens)
// Before: build the app into an iPhone 17 Pro Max Simulator and open it once (§4 steps 1–2), then `node camera.js`.
// progress-chart is the one screen that needs a hand: the script waits until you scrolled the page (simctl can't).
// The Coach goes last, after every language's other screens: it's Premium, so the script shows the Simulator's app ID
// and waits until you gave it Premium in RevenueCat (docs/screenshots.md §4). `--only coach --keep-id` takes it again with
// the last run's ID, while that still has Premium: no new grant, no waiting.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

import { COPY, LANGS } from './copy.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const BUNDLE = 'com.p1kmr.facerep';
const args = process.argv.slice(2);
const opt = (name) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : null);
const DEVICE = opt('device') ?? 'booted';
const ONLY = opt('only')?.split(',') ?? null;
const KEEP_ID = args.includes('--keep-id');
if (KEEP_ID && ONLY?.join() !== 'coach') throw new Error('--keep-id is for --only coach: the other screens show a free user');
const langs = args.filter((a, i) => !a.startsWith('--') && !['--only', '--device'].includes(args[i - 1]));
const LOCALES = { en: 'en_US', es: 'es_ES', 'pt-BR': 'pt_BR', de: 'de_DE', fr: 'fr_FR', it: 'it_IT', ja: 'ja_JP', ko: 'ko_KR' };

// Free exercises only: the Simulator shows what a free user gets (docs/screenshots.md §1).
const workout = (ids) => `facerep://workout?ids=${ids.join(',')}&kind=single`;
const CHEEKS = workout(['06-cheek-lift', '07-fish-face', '09-brow-lift', '19-pout', '02-chin-lift']);
const BROWS = workout(['09-brow-lift', '06-cheek-lift', '07-fish-face', '19-pout', '02-chin-lift']);
// Seconds after the link to the middle of the second squeeze (3 s get ready, then hold and relax; the screen takes
// about 0.7 s to open): Cheek Lift holds 5 s and relaxes 3 s, Brow Lift 3 s and 2 s.
const CHEEK_SQUEEZE = 14.2;
const BROW_SQUEEZE = 10.3;

/** Three scans with every score, as with Premium (the chart's points), each with its photo, and a month of workouts. */
const SCANS = { seed: ['--done', '30', '--scans', '3', '--photos'], camera: { scan: 'scan' }, photos: 3 };

/**
 * The screens in capture order. `seed`: sim-seed.js options; `camera`: stand-in pictures; `photos`: how many demo scans
 * get the scan's stand-in as their photo; `at`: seconds to wait; `light`: see lightAt; `hand`: what to do by hand first.
 */
const SCREENS = [
  { name: 'today', seed: ['--done', '2'] },
  { name: 'exercise-man', seed: ['--guide', 'man', '--done', '2'], url: 'facerep://exercise/02-chin-lift' },
  { name: 'workout', seed: ['--done', '2'], url: CHEEKS, at: CHEEK_SQUEEZE },
  { name: 'workout-man', seed: ['--guide', 'man', '--done', '2'], url: BROWS, at: BROW_SQUEEZE },
  { name: 'workout-mirror', seed: ['--done', '2', '--mirror'], camera: { mirror: 'mirror-woman' }, url: CHEEKS, at: CHEEK_SQUEEZE },
  { name: 'workout-mirror-man', seed: ['--guide', 'man', '--done', '2', '--mirror'], camera: { mirror: 'mirror-man' }, url: CHEEKS, at: CHEEK_SQUEEZE },
  // The relaxed face's hold with the light on his cheeks, after "Photo saved on this iPhone" appeared.
  { name: 'scan', seed: ['--done', '2', '--photos'], camera: { scan: 'scan' }, url: 'facerep://scan?start=1', at: 5.4, light: [370, 450] },
  { name: 'scan-result', ...SCANS, url: 'facerep://scan-result?id=demo-scan-3', at: 4 },
  { name: 'progress', ...SCANS, url: 'facerep://progress', at: 4 },
  { name: 'progress-chart', ...SCANS, url: 'facerep://progress', at: 4, hand: 'Scroll the page up until the whole card with the chart shows, clear of the tab bar.' },
  { name: 'guide', seed: ['--onboarding'], url: 'facerep://onboarding/guide' },
  { name: 'coach', seed: ['--done', '11'], coach: true },
];

const run = (cmd, cmdArgs, input) => execFileSync(cmd, cmdArgs, { input, encoding: 'utf8', stdio: [input ? 'pipe' : 'ignore', 'pipe', 'pipe'] });
const simctl = (...a) => run('xcrun', ['simctl', ...a]);
const sleep = (s) => new Promise((resolve) => setTimeout(resolve, s * 1000));
const container = () => simctl('get_app_container', DEVICE, BUNDLE, 'data').trim();
const database = () => path.join(container(), 'Documents/SQLite/facerep.db');
const sql = (query) => run('sqlite3', [database(), query]).trim();

function quit() {
  try {
    simctl('terminate', DEVICE, BUNDLE);
  } catch {
    // It wasn't running.
  }
}

function seed(options) {
  quit();
  run('sqlite3', [database()], run('node', [path.join(HERE, 'sim-seed.js'), ...options]));
}

function cameras(pictures = {}, photos = 0) {
  // The app's image cache keys pictures by file address, and every stand-in for the mirror is mirror.jpg: without
  // this, his mirror screen showed her picture from the screen before.
  fs.rmSync(path.join(container(), 'Library/Caches/com.hackemist.SDImageCache'), { recursive: true, force: true });
  const dir = path.join(container(), 'Documents/SimulatorCamera');
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  for (const [as, file] of Object.entries(pictures)) {
    // The picture, and where the face's parts are in it if camera.js wrote that too.
    for (const ext of ['jpg', 'json']) {
      const from = path.join(HERE, 'raw/camera', `${file}.${ext}`);
      if (ext === 'jpg' || fs.existsSync(from)) fs.copyFileSync(from, path.join(dir, `${as}.${ext}`));
    }
  }
  // The demo scans' photos (sim-seed.js --photos names them), where the app keeps its own.
  const saved = path.join(container(), 'Library/Application Support/FaceScanPhotos');
  if (photos) fs.mkdirSync(saved, { recursive: true });
  for (let n = 1; n <= photos; n++) fs.copyFileSync(path.join(HERE, 'raw/camera/scan.jpg'), path.join(saved, `demo-scan-${n}.jpg`));
}

async function launch(lang) {
  // A fresh app every time: one still running would keep its old data on screen.
  simctl('launch', '--terminate-running-process', DEVICE, BUNDLE, '-AppleLanguages', `(${lang})`, '-AppleLocale', LOCALES[lang]);
  await sleep(3.5);
}

const shot = (file) => simctl('io', DEVICE, 'screenshot', '--type=png', file);

/** Where the scan's line of light is, in points from the top: the row with the most near-white pixels over the face. */
async function lightAt(file) {
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let best = { y: -1, count: 0 };
  for (let y = 180 * 3; y < 620 * 3; y++) {
    let count = 0;
    for (let x = 60 * 3; x < 380 * 3; x++) {
      const i = (y * info.width + x) * 3;
      if (data[i] > 238 && data[i + 1] > 205 && data[i + 2] > 185) count++;
    }
    if (count > best.count) best = { y, count };
  }
  return best.count > 90 ? Math.round(best.y / 3) : null;
}

/** The scan with its light between two heights (points): the light passes in two seconds, so it may take a few runs. */
async function shotOfLight(screen, lang, file) {
  const [from, to] = screen.light;
  for (let run = 1; run <= 6; run++) {
    for (let i = 0; i < 3; i++) {
      shot(file);
      const y = await lightAt(file);
      if (y !== null && y >= from && y <= to) return;
    }
    console.log(`  ${lang}: the light wasn't on his cheeks in run ${run}, again`);
    seed(screen.seed);
    cameras(screen.camera, screen.photos);
    await launch(lang);
    simctl('openurl', DEVICE, screen.url);
    await sleep(screen.at + run * 0.15);
  }
  throw new Error(`${lang}: no picture with the light between ${from} and ${to} points`);
}

/** Waits until the person at the Mac did something in the Simulator that simctl can't. */
async function byHand(what) {
  const prompt = readline.createInterface({ input: process.stdin, output: process.stdout });
  await prompt.question(`${what} Then press Enter. `);
  prompt.close();
}

/**
 * The white cards that hold the orange buttons below `fromY` (pixels), last first, in points: [x, y, width, height].
 * The buttons are a gradient from orange to red; the user's question bubbles and red links are one flat red.
 */
async function cardsWithButtons(file, fromY) {
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const px = (x, y) => data.subarray((y * info.width + x) * 3, (y * info.width + x) * 3 + 3);
  const white = ([r, g, b]) => r >= 252 && g >= 252 && b >= 252;
  const buttonRow = (y) => {
    let red = 0;
    let orange = 0;
    for (let x = 0; x < info.width; x++) {
      const [r, g, b] = px(x, y);
      if (r > 215 && g > 40 && g < 150 && b < 95) {
        red++;
        if (g > 85) orange++;
      }
    }
    return red >= 250 && orange >= 60;
  };
  const buttons = [];
  for (let y = info.height - 1, bottom = -1; y >= fromY; y--) {
    const isButton = buttonRow(y);
    if (isButton && bottom < 0) bottom = y;
    if (!isButton && bottom >= 0) {
      if (bottom - y > 60) buttons.push({ top: y + 1, bottom });
      bottom = -1;
    }
  }
  const pt = (v) => Math.round(v / 3);
  return buttons.map(({ top, bottom }) => {
    const probe = top - 24;
    let left = 0;
    while (left < info.width / 2 && !white(px(left, probe))) left++;
    let right = info.width - 1;
    while (right > info.width / 2 && !white(px(right, probe))) right--;
    const column = left + 24;
    let cardTop = probe;
    while (cardTop > 0 && white(px(column, cardTop - 1))) cardTop--;
    let cardBottom = bottom;
    while (cardBottom < info.height - 1 && white(px(column, cardBottom + 1))) cardBottom++;
    return { box: [pt(left), pt(cardTop), pt(right - left + 1), pt(cardBottom - cardTop + 1)], buttonTop: pt(top) };
  });
}

/**
 * Where a card stands on the page, in points: the longest stretch of `inside` pixels 8 points in from its left edge, and
 * what its round corners (`corner` points) cut off that stretch.
 */
async function cardBox(file, inside, corner) {
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const x = (16 + 8) * 3;
  let best = [0, 0];
  for (let y = 100 * 3, top = -1; y <= info.height; y++) {
    const i = (y * info.width + x) * 3;
    const hit = y < info.height && inside(data[i], data[i + 1], data[i + 2]);
    if (hit && top < 0) top = y;
    if (!hit && top >= 0) {
      if (y - top > best[1] - best[0]) best = [top, y];
      top = -1;
    }
  }
  const [top, bottom] = best.map((v) => Math.round(v / 3));
  if (bottom - top < 100) throw new Error(`${file}: no card found`);
  const cut = Math.round(corner - Math.sqrt(corner ** 2 - (corner - 8) ** 2));
  return [16, top - cut, 408, bottom - top + 2 * cut];
}
const dark = (r, g, b) => r < 70 && g < 70 && b < 70;
const white = (r, g, b) => r >= 252 && g >= 252 && b >= 252;

/** The cards lifted out of this language's screens (art.js --sim), in points of the 440 × 956 screen. */
async function measure(lang) {
  const dir = path.join(HERE, 'sim', lang);
  const regions = fs.existsSync(regionsFile(lang)) ? JSON.parse(fs.readFileSync(regionsFile(lang), 'utf8')) : {};
  const has = (name) => fs.existsSync(path.join(dir, `${name}.png`));
  if (has('coach')) {
    // The reminder card is the last one, the routine the one before.
    const [card, routine] = await cardsWithButtons(path.join(dir, 'coach.png'), 600);
    regions.card = card?.box;
    regions.routine = routine?.box;
  }
  if (has('progress-chart')) regions.chart = await cardBox(path.join(dir, 'progress-chart.png'), white, 20);
  if (has('scan-result')) regions.stage = await cardBox(path.join(dir, 'scan-result.png'), dark, 28);
  fs.writeFileSync(regionsFile(lang), JSON.stringify(regions) + '\n');
}

async function coach(lang, out) {
  await launch(lang);
  await sleep(6); // the app asks RevenueCat again at each launch
  const { chat } = COPY[lang];
  const questions = [chat.before, chat.routine, chat.ask2].filter(Boolean);
  for (const q of questions) {
    const before = Number(sql("SELECT COUNT(*) FROM chat_messages WHERE role = 'assistant'"));
    simctl('openurl', DEVICE, `facerep://coach?q=${encodeURIComponent(q)}&send=1`);
    for (let waited = 0; Number(sql("SELECT COUNT(*) FROM chat_messages WHERE role = 'assistant'")) <= before; waited += 1) {
      if (waited > 45) throw new Error(`${lang}: the Coach didn't answer "${q}"`);
      await sleep(1);
    }
    await sleep(2);
  }
  shot(out);
  console.log(`  ${lang} coach answers (read them before keeping the screen):`);
  for (const line of sql("SELECT role || ': ' || text FROM chat_messages ORDER BY created_at, rowid").split('\n')) console.log(`    ${line}`);
}

/** The Coach is Premium: waits until the Simulator's app ID has it. */
async function waitForPremium() {
  const id = JSON.parse(sql("SELECT value FROM kv WHERE key = 'facerep.appUserId'")).data;
  console.log(`\nThe Coach needs Premium. In RevenueCat → FaceRep → Customers, open this ID and grant the entitlement "premium" for one day:\n  ${id}`);
  await byHand('Granted?');
}

const regionsFile = (lang) => path.join(HERE, 'sim', lang, 'regions.json');

if (args.includes('--regions')) {
  for (const lang of langs.length ? langs : LANGS) await measure(lang);
  process.exit(0);
}

// Every screen but the Coach shows a free user (docs/screenshots.md §1): start from a new app ID, never one with Premium.
if (!KEEP_ID) {
  seed(['--new-id']);
  simctl('keychain', DEVICE, 'reset');
}

const wanted = SCREENS.filter((s) => !ONLY || ONLY.includes(s.name));
const runLangs = langs.length ? langs : LANGS;
for (const lang of runLangs) {
  const dir = path.join(HERE, 'sim', lang);
  fs.mkdirSync(dir, { recursive: true });
  for (const screen of wanted.filter((s) => !s.coach)) {
    seed(screen.seed);
    cameras(screen.camera, screen.photos);
    await launch(lang);
    if (screen.url) {
      simctl('openurl', DEVICE, screen.url);
      await sleep(screen.at ?? 2.5);
    }
    const file = path.join(dir, `${screen.name}.png`);
    if (screen.hand) await byHand(`${lang}: ${screen.hand}`);
    if (screen.light) await shotOfLight(screen, lang, file);
    else shot(file);
    console.log(`${lang}: ${screen.name}`);
  }
}
const coachScreen = wanted.find((s) => s.coach);
if (coachScreen) {
  if (!KEEP_ID) {
    seed(coachScreen.seed);
    await launch(runLangs[0]); // makes the app ID when this run started with a new one
    await waitForPremium();
  }
  for (const lang of runLangs) {
    seed(coachScreen.seed);
    cameras(coachScreen.camera);
    await coach(lang, path.join(HERE, 'sim', lang, `${coachScreen.name}.png`));
    console.log(`${lang}: ${coachScreen.name}`);
  }
}
for (const lang of runLangs) await measure(lang);
simctl('terminate', DEVICE, BUNDLE);
