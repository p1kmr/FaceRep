// Makes FaceRep's photo posts (TikTok photo mode, Instagram carousels): one 1080 x 1920 PNG per page, drawn by
// Google Chrome. Nothing is installed. Run from the FaceRep folder:
//   node reels/photos/render.mjs                    every post
//   node reels/photos/render.mjs 02-leo-thinking    one post
// Each post folder (NN-name/) has pictures.txt (the pages in posting order, one per line) and post.txt (the post
// text). The output goes to reels/all-reels-for-gdrive/photo-posts/<NN Name>/: 1.png, 2.png, ..., post.txt and, on a
// Mac, slideshow.mp4 (the pictures as a looping video, made by slideshow.swift).

import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const OUT = join(here, '..', 'all-reels-for-gdrive', 'photo-posts');
const CHROME = ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find(existsSync);
const W = 1080;
const H = 1920;

if (!CHROME) throw new Error('Google Chrome not found');
const only = process.argv[2];
const posts = readdirSync(here).filter((n) => /^\d\d-/.test(n) && (!only || n === only));
if (!posts.length) throw new Error(`no post folder ${only ?? ''}`);

/** "02-leo-thinking" -> "02 Leo thinking" */
const title = (folder) => {
  const [num, ...words] = folder.split('-');
  const name = words.join(' ');
  return `${num} ${name[0].toUpperCase()}${name.slice(1)}`;
};

/** Width and height from a PNG's header. */
const pngSize = (file) => {
  const b = readFileSync(file);
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
};

const profile = mkdtempSync(join(tmpdir(), 'facerep-photos-'));
try {
  for (const post of posts) {
    const dir = join(here, post);
    const pages = readFileSync(join(dir, 'pictures.txt'), 'utf8').split('\n').map((l) => l.trim()).filter(Boolean);
    const out = join(OUT, title(post));
    mkdirSync(out, { recursive: true });
    pages.forEach((page, i) => {
      const png = join(out, `${i + 1}.png`);
      rmSync(png, { force: true });
      spawnSync(CHROME, [
        '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
        '--allow-file-access-from-files', `--user-data-dir=${profile}`, `--window-size=${W},${H}`,
        '--virtual-time-budget=3000', `--screenshot=${png}`, pathToFileURL(resolve(dir, page)).href,
      ], { stdio: 'ignore' });
      if (!existsSync(png)) throw new Error(`Chrome made no picture for ${post}/${page}`);
      const [w, h] = pngSize(png);
      if (w !== W || h !== H) throw new Error(`${post}/${page} is ${w} x ${h}, not ${W} x ${H}`);
    });
    copyFileSync(join(dir, 'post.txt'), join(out, 'post.txt'));
    console.log(`${title(post)}: ${pages.length} pictures + post.txt`);
    if (process.platform !== 'darwin') {
      console.log('  no slideshow.mp4: it needs macOS (AVFoundation)');
      continue;
    }
    const video = spawnSync('swift', [join(here, 'slideshow.swift'), out], { encoding: 'utf8' });
    if (video.status !== 0) throw new Error(`slideshow.mp4 failed for ${post}:\n${video.stderr}`);
    console.log(`  ${video.stdout.trim()}`);
  }
} finally {
  rmSync(profile, { recursive: true, force: true });
}
