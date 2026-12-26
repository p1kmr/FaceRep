// The cover:  node render/cover.mjs drawn.png cover.png
import { readFileSync, writeFileSync } from 'node:fs';
import { createCanvas, Image } from './page.mjs';
const [from, to] = process.argv.slice(2), c0 = createCanvas(1080, 1920), c = c0.getContext('2d');
const im = new Image(); await new Promise((ok, no) => { im.onload = ok; im.onerror = no; im.src = readFileSync(from); }); c.drawImage(im, 0, 0, 1080, 1920);
const g = c.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, 'rgba(12,14,30,0.80)'); g.addColorStop(0.62, 'rgba(12,14,30,0.52)'); g.addColorStop(1, 'rgba(12,14,30,0)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 760);
c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#FFF4DE';
for (const [text, y, size] of [['Nobody sat', 338, 158], ['next to him.', 498, 158]]) { c.font = `${size}px "Young Serif"`; c.shadowColor = 'rgba(8,10,22,0.8)'; c.shadowBlur = 40; c.shadowOffsetY = 6; c.fillText(text, 540, y); c.shadowBlur = 10; c.fillText(text, 540, y); }
writeFileSync(to, c0.toBuffer('image/png'));
