// The 2D pen: Skia's canvas and the film's fonts.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { woff2ToTtf } from './woff2.mjs';

const TOOLS = ['/opt/node-tools/', import.meta.url].map((x) => createRequire(x));
const library = () => { for (const r of TOOLS) try { return r('@napi-rs/canvas'); } catch {} throw new Error('needs @napi-rs/canvas'); };
const { createCanvas, GlobalFonts, Image, Path2D } = library(), here = (p) => fileURLToPath(new URL(`../assets/${p}`, import.meta.url));
for (const [family, file] of [['Young Serif', 'YoungSerif-Regular.ttf'], ['Lora', 'Lora-Bold.ttf'], ['Inter', 'Inter-Medium.otf'], ['Inter', 'Inter-Bold.otf'], ['Inter', 'Inter-SemiBold.otf']]) GlobalFonts.register(readFileSync(here(`fonts/${file}`)), family);
GlobalFonts.register(woff2ToTtf(readFileSync(here('fonts/fraunces-latin-600-normal.woff2'))), 'Fraunces');
const icon = new Image();
icon.src = readFileSync(here('icon.png'));
await icon.decode?.();
export { createCanvas, Image, Path2D, icon };
