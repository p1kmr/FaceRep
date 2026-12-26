/**
 * The guide's drawing for the face scan's look (docs/images.md "The scan's face"): map/scan.webp, made from the face
 * map's grey face (map/base.webp) by `npm run images` when it's missing. The white paper becomes see-through and the grey darker, so the
 * same face stands on the scan's dark stage like steel. Nothing is redrawn: same face, same size, same place, so the points in
 * constants/guideFaces.ts fit it.
 */

/** Paper: this bright, and joined to the picture's edge. */
const PAPER = 238;
/** The paper's shine on the hair's edge goes too: this bright, this many pixels deep (white pockets first, then the rim). */
const RIMS = [
  { bright: 224, depth: 16 },
  { bright: 118, depth: 4 },
];
/** Darker greys, like steel in a dark room. */
const TONE = { gamma: 1.9, top: 238 };
const TINT = [0.96, 0.985, 1.03];
/** The face darkens towards its outline: from this at the edge to full light a little inside (this blur, in pixels). */
const EDGE = { light: 0.28, blur: 13 };
/** Shares of the height between which the neck fades out. */
const FADE = [0.72, 0.86];
const WEBP = { quality: 84, alphaQuality: 90, effort: 6 };

/** 1 for every pixel of paper: from the edges inwards, then the rim. */
function paperOf(grey, width, height) {
  const paper = new Uint8Array(width * height);
  let front = [];
  const take = (i, limit, next) => {
    if (paper[i] || grey[i] < limit) return;
    paper[i] = 1;
    next.push(i);
  };
  const around = (i, limit, next) => {
    const x = i % width;
    if (x > 0) take(i - 1, limit, next);
    if (x < width - 1) take(i + 1, limit, next);
    if (i >= width) take(i - width, limit, next);
    if (i < width * (height - 1)) take(i + width, limit, next);
  };
  for (let x = 0; x < width; x++) take(x, PAPER, front);
  for (let y = 0; y < height; y++) for (const x of [0, width - 1]) take(y * width + x, PAPER, front);
  let edge = [];
  while (front.length) {
    const next = [];
    for (const i of front) around(i, PAPER, next);
    edge = edge.concat(front);
    front = next;
  }
  for (const { bright, depth } of RIMS) {
    let rim = edge;
    for (let d = 0; d < depth; d++) {
      const next = [];
      for (const i of rim) around(i, bright, next);
      edge = edge.concat(next);
      rim = next;
    }
  }
  return paper;
}

/** Writes `to` (WebP with a see-through background) from the grey face `from`. */
async function makeScanFace(sharp, from, to) {
  const { data, info } = await sharp(from).removeAlpha().greyscale().raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const grey = new Uint8Array(width * height);
  for (let i = 0; i < grey.length; i++) grey[i] = data[i * channels];
  const face = Buffer.from(paperOf(grey, width, height).map((p) => (p ? 0 : 255)));
  /** The face's shape with an edge this soft: 0 on the paper, 1 inside. */
  const blurred = async (sigma) => {
    const { data: d, info: n } = await sharp(face, { raw: { width, height, channels: 1 } }).blur(sigma).raw().toBuffer({ resolveWithObject: true });
    return (i) => d[i * n.channels] / 255;
  };
  const [soft, inside] = [await blurred(1.4), await blurred(EDGE.blur)];
  const out = Buffer.alloc(width * height * 4);
  for (let i = 0; i < grey.length; i++) {
    const y = Math.floor(i / width) / height;
    const fade = Math.min(1, Math.max(0, (FADE[1] - y) / (FADE[1] - FADE[0])));
    const light = Math.min(1, EDGE.light + (1 - EDGE.light) * Math.max(0, (inside(i) - 0.5) / 0.42));
    const value = Math.pow(grey[i] / 255, TONE.gamma) * TONE.top * light;
    TINT.forEach((tint, c) => (out[i * 4 + c] = Math.min(255, Math.round(value * tint))));
    // The soft edge starts inside the face, so no paper shows through it.
    const alpha = Math.max(0, (soft(i) - 0.4) / 0.6);
    out[i * 4 + 3] = Math.round(alpha * fade * fade * (3 - 2 * fade) * 255);
  }
  await sharp(out, { raw: { width, height, channels: 4 } }).webp(WEBP).toFile(to);
}

module.exports = { makeScanFace };
