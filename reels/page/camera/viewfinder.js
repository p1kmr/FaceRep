// A phone camera's viewfinder over the whole frame (reels/page/camera), drawn on top of the picture: the top bar
// (flash, a red LIVE dot, HDR), the rule-of-thirds grid, the focus square with its tag, the level line, the zoom
// buttons, the modes, the shutter button and the flip button, which turns into a trash bin when a photo is thrown
// away. The photos' stack on the thumbnail is photos.js. Generic camera look, not any one phone's app.

import { clamp, easeBack, easeOut } from '/page/draw.js';
import { YELLOW } from '/page/explain.js';

export const TOP = 168, BOTTOM = 1590; // the picture shows between these rows
export const THUMB = [176, 1772], SHUTTER = [540, 1772], BIN = [904, 1772];
const UI = '-apple-system, system-ui, "Helvetica Neue", Arial, sans-serif';
const RED = '#FF3B30';

// o: focus { x, y, size, color, since (seconds since it last changed) }, tag { text, color } under the focus square,
// level { y, on (0-1: its halves line up and turn yellow) }, zoom (1 or 2), press (seconds since the shutter was
// pressed), bin (0-1: the trash bin in place of the flip button), binShake (pixels), binOpen (0-1, its lid).
export function viewfinder(c, t, o = {}) {
  grid(c);
  if (o.focus) focus(c, o.focus, o.tag);
  if (o.level) level(c, o.level);
  bars(c, t);
  zoomButtons(c, o.zoom ?? 1);
  shutter(c, o.press ?? Infinity);
  if ((o.bin ?? 0) > 0) bin(c, o.bin, o.binShake ?? 0, o.binOpen ?? 0);
  else flip(c);
}

function grid(c) {
  const h3 = (BOTTOM - TOP) / 3;
  c.save();
  c.strokeStyle = 'rgba(255, 255, 255, 0.3)';
  c.lineWidth = 2;
  c.beginPath();
  for (const x of [360, 720]) {
    c.moveTo(x, TOP);
    c.lineTo(x, BOTTOM);
  }
  for (const y of [TOP + h3, TOP + 2 * h3]) {
    c.moveTo(0, y);
    c.lineTo(1080, y);
  }
  c.stroke();
  c.restore();
}

// The focus square: it lands from a little bigger when it changes; a tag in a coloured pill above its corner.
function focus(c, { x, y, size, color = YELLOW, since = 1 }, tag) {
  const s = (size / 2) * (1 + 0.2 * (1 - easeOut(clamp(since / 0.3))));
  c.save();
  c.strokeStyle = color;
  c.lineWidth = 4;
  c.shadowColor = 'rgba(0, 0, 0, 0.4)';
  c.shadowBlur = 8;
  c.strokeRect(x - s, y - s, 2 * s, 2 * s);
  c.beginPath();
  for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    c.moveTo(x + dx * s, y + dy * s);
    c.lineTo(x + dx * (s - 22), y + dy * (s - 22));
  }
  c.stroke();
  if (tag) {
    c.shadowBlur = 0;
    c.font = '46px Anton';
    const w = c.measureText(tag.text).width + 36, top = Math.min(BOTTOM - 150, y + s + 14); // under the square
    c.fillStyle = tag.color ?? color;
    c.beginPath();
    c.roundRect(x - s, top, w, 64, 14);
    c.fill();
    c.fillStyle = '#FFFFFF';
    c.textBaseline = 'middle';
    c.fillText(tag.text, x - s + 18, top + 34);
  }
  c.restore();
}

// The level: two short lines either side and a middle one that tilts until the phone is level, then all yellow.
function level(c, { y, on }) {
  const done = on >= 0.99;
  c.save();
  c.translate(540, y);
  c.strokeStyle = done ? YELLOW : 'rgba(255, 255, 255, 0.92)';
  c.lineWidth = 5;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(-250, 0);
  c.lineTo(-140, 0);
  c.moveTo(140, 0);
  c.lineTo(250, 0);
  c.stroke();
  c.rotate(0.22 * (1 - on));
  c.beginPath();
  c.moveTo(-110, 0);
  c.lineTo(110, 0);
  c.stroke();
  c.restore();
}

function bars(c, t) {
  c.save();
  c.fillStyle = 'rgba(0, 0, 0, 0.62)';
  c.fillRect(0, 0, 1080, TOP);
  c.fillStyle = 'rgba(0, 0, 0, 0.8)';
  c.fillRect(0, BOTTOM, 1080, 1920 - BOTTOM);
  c.fillStyle = '#FFFFFF';
  c.strokeStyle = '#FFFFFF';
  c.lineWidth = 3;
  c.beginPath(); // the flash: a bolt in a ring
  c.arc(86, 100, 32, 0, Math.PI * 2);
  c.stroke();
  c.beginPath();
  for (const [i, [x, y]] of [[-7, -20], [9, -20], [2, -4], [13, -4], [-9, 21], [-2, 3], [-13, 3]].entries()) {
    c[i ? 'lineTo' : 'moveTo'](86 + x, 100 + y);
  }
  c.closePath();
  c.fill();
  c.globalAlpha = Math.sin(t * 5) > -0.3 ? 1 : 0.35; // the live dot blinks
  c.fillStyle = RED;
  c.beginPath();
  c.arc(478, 100, 12, 0, Math.PI * 2);
  c.fill();
  c.globalAlpha = 1;
  c.fillStyle = '#FFFFFF';
  c.font = `700 34px ${UI}`;
  c.textBaseline = 'middle';
  c.fillText('LIVE', 500, 102);
  c.font = `700 30px ${UI}`;
  c.textAlign = 'right';
  c.fillText('HDR', 1020, 102);
  c.textAlign = 'center';
  c.font = `600 32px ${UI}`;
  c.letterSpacing = '3px';
  for (const [label, x, color] of [['VIDEO', 336, '#FFFFFF'], ['PHOTO', 540, YELLOW], ['PORTRAIT', 752, '#FFFFFF']]) {
    c.fillStyle = color;
    c.fillText(label, x, 1640);
  }
  c.restore();
}

function zoomButtons(c, zoom) {
  c.save();
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  [['.5', 440], [zoom >= 2 ? '1' : '1x', 540], [zoom >= 2 ? '2x' : '2', 640]].forEach(([label, x], i) => {
    const on = (zoom >= 2 && i === 2) || (zoom < 2 && i === 1), r = on ? 42 : 32;
    c.fillStyle = on ? 'rgba(18, 18, 22, 0.78)' : 'rgba(18, 18, 22, 0.5)';
    c.beginPath();
    c.arc(x, 1520, r, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = on ? YELLOW : '#FFFFFF';
    c.font = `700 ${on ? 30 : 25}px ${UI}`;
    c.fillText(label, x, 1521);
  });
  c.restore();
}

// The shutter: a white ring and disc; the disc shrinks and greys for a moment when pressed.
function shutter(c, press) {
  const p = press < 0.2 ? Math.sin((Math.PI * press) / 0.2) : 0, [x, y] = SHUTTER;
  c.save();
  c.strokeStyle = '#FFFFFF';
  c.lineWidth = 8;
  c.beginPath();
  c.arc(x, y, 86, 0, Math.PI * 2);
  c.stroke();
  c.fillStyle = p > 0 ? `rgb(${255 - 70 * p}, ${255 - 70 * p}, ${255 - 70 * p})` : '#FFFFFF';
  c.beginPath();
  c.arc(x, y, 70 - 12 * p, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

function flip(c) {
  const [x, y] = BIN;
  c.save();
  c.fillStyle = 'rgba(255, 255, 255, 0.16)';
  c.beginPath();
  c.arc(x, y, 50, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#FFFFFF';
  c.lineWidth = 5;
  c.lineCap = 'round';
  for (const s of [-1, 1]) { // two arrows chasing round
    c.beginPath();
    c.arc(x, y, 22, s < 0 ? Math.PI * 1.05 : Math.PI * 0.05, s < 0 ? Math.PI * 1.85 : Math.PI * 0.85);
    c.stroke();
    const a = s < 0 ? Math.PI * 1.85 : Math.PI * 0.85, ax = x + 22 * Math.cos(a), ay = y + 22 * Math.sin(a);
    c.beginPath();
    c.moveTo(ax - 10 * s, ay - 2 * s);
    c.lineTo(ax, ay);
    c.lineTo(ax + 2 * s, ay - 11 * s);
    c.stroke();
  }
  c.restore();
}

// The trash bin, red, popping in (a 0-1), its lid open (0-1) and a shake when a photo lands.
function bin(c, a, shake, open) {
  const [x, y] = BIN, k = easeBack(clamp(a));
  c.save();
  c.translate(x + shake * Math.sin(shake * 3.1), y);
  c.scale(k, k);
  c.fillStyle = RED;
  c.beginPath();
  c.arc(0, 0, 54, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#FFFFFF';
  c.beginPath();
  c.moveTo(-20, -12);
  c.lineTo(20, -12);
  c.lineTo(16, 28);
  c.lineTo(-16, 28);
  c.closePath();
  c.fill();
  c.strokeStyle = RED;
  c.lineWidth = 3.5;
  c.beginPath();
  for (const lx of [-7, 0, 7]) {
    c.moveTo(lx, -4);
    c.lineTo(lx * 0.85, 21);
  }
  c.stroke();
  c.translate(-24, -18);
  c.rotate(-0.7 * open);
  c.fillStyle = '#FFFFFF';
  c.fillRect(0, -6, 48, 7);
  c.fillRect(17, -12, 14, 7);
  c.restore();
}
