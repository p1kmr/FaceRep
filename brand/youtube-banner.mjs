// FaceRep YouTube channel banner: 2560 x 1440, the dark icon's look (graphite + the hot barbell smile).
// Everything that matters sits in YouTube's safe area (1546 x 423 in the middle), which every device shows;
// TVs show the whole picture, desktops a 2560 x 423 strip. Drawn in Google Chrome (no new dependency), Anton from
// app/assets/fonts. Run from the repo root: `node brand/youtube-banner.mjs` (add `--safe` to see the safe area).
// Writes brand/youtube/banner.png. Words: no "free", no result promises (the app's rules).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const W = 2560, H = 1440, SAFE = { w: 1546, h: 423 };
const safe = process.argv.includes('--safe');

const anton = fs.readFileSync(path.join(ROOT, 'app/assets/fonts/Anton-Regular.ttf')).toString('base64');
// The mark from brand/logo.mjs, cut to its edges (the glyph spans about x 184-840, y 284-683 of 1024).
const mark = (w) => fs.readFileSync(path.join(ROOT, 'brand/svg/mark-hot.svg'), 'utf8')
  .replace(/width="1024" height="1024" viewBox="0 0 1024 1024"/, `width="${w}" height="${Math.round(w * 430 / 684)}" viewBox="170 270 684 430"`);
const ghost = (w, style) => `<div class="ghost" style="${style}">${mark(w)}</div>`;

const html = `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: Anton; src: url(data:font/ttf;base64,${anton}); }
* { margin: 0; box-sizing: border-box; }
body { width: ${W}px; height: ${H}px; overflow: hidden; font-family: Anton, sans-serif; color: #fff;
  background: radial-gradient(ellipse 900px 520px at 50% 50%, rgba(255,75,69,0.20), transparent 70%),
    linear-gradient(180deg, #2A2E35, #0D0F12); position: relative; }
.ghost { position: absolute; opacity: 0.07; }
.row { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); display: flex; align-items: center; gap: 72px; }
.name { font-size: 205px; line-height: 0.95; letter-spacing: 4px; }
.tag { font-size: 60px; line-height: 1; letter-spacing: 9px; margin-top: 22px;
  background: linear-gradient(90deg, #FF8A3D, #FF4B45 55%, #E5322D); -webkit-background-clip: text; color: transparent; }
.line { font-family: -apple-system, 'Helvetica Neue', Arial, sans-serif; font-weight: 600; font-size: 38px; white-space: nowrap;
  letter-spacing: 1px; color: rgba(255,255,255,0.72); margin-top: 22px; }
.safe { position: absolute; left: ${(W - SAFE.w) / 2}px; top: ${(H - SAFE.h) / 2}px; width: ${SAFE.w}px; height: ${SAFE.h}px;
  outline: 4px dashed #0f0; }
</style>
${ghost(1100, 'left: -520px; top: 120px; transform: rotate(-12deg);')}
${ghost(1100, 'right: -520px; top: 700px; transform: rotate(12deg);')}
<div class="row">
  ${mark(380)}
  <div>
    <div class="name">FACEREP</div>
    <div class="tag">LOOKSMAX &amp; JAWLINE</div>
    <div class="line">On the App Store</div>
  </div>
</div>
${safe ? '<div class="safe"></div>' : ''}`;

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'facerep-banner-'));
const page = path.join(tmp, 'banner.html');
fs.writeFileSync(page, html);
const out = path.join(ROOT, 'brand/youtube', safe ? 'banner-safe.png' : 'banner.png');
fs.mkdirSync(path.dirname(out), { recursive: true });
const run = spawnSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${path.join(tmp, 'profile')}`,
  `--window-size=${W},${H}`, '--force-device-scale-factor=1', '--virtual-time-budget=2000', `--screenshot=${out}`, `file://${page}`],
  { stdio: 'ignore', timeout: 60000 });
fs.rmSync(tmp, { recursive: true, force: true });
if (run.status !== 0 || !fs.existsSync(out)) { console.log('FAIL Chrome did not write the banner.'); process.exit(1); }
console.log(`Wrote ${path.relative(ROOT, out)} (${W} x ${H})`);
