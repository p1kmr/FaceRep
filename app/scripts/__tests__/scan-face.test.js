const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const sharp = require('sharp');

const { makeScanFace } = require('../scan-face');

const WIDTH = 120;
const HEIGHT = 160;

/** A grey head on white paper: an ellipse with a shaded edge, and a white eye inside that isn't paper. */
function drawing() {
  const data = Buffer.alloc(WIDTH * HEIGHT, 255);
  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++) {
      const r = Math.hypot((x - 60) / 40, (y - 75) / 70);
      if (r < 1) data[y * WIDTH + x] = Math.hypot(x - 50, y - 60) < 4 ? 250 : 170;
    }
  }
  return sharp(data, { raw: { width: WIDTH, height: HEIGHT, channels: 1 } });
}

describe('makeScanFace (npm run images)', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'scan-face-'));
  afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

  it('takes the paper away and darkens the face, at the same size and place', async () => {
    const [from, to] = [path.join(dir, 'base.png'), path.join(dir, 'scan.webp')];
    await drawing().png().toFile(from);
    await makeScanFace(sharp, from, to);
    const { data, info } = await sharp(to).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    expect([info.width, info.height, info.channels]).toEqual([WIDTH, HEIGHT, 4]);
    const at = (x, y) => [...data.subarray((y * WIDTH + x) * 4, (y * WIDTH + x) * 4 + 4)];
    for (const [x, y] of [[2, 2], [117, 2], [60, 1], [5, 80], [115, 80]]) expect(at(x, y)[3]).toBeLessThan(10);
    const cheek = at(70, 80);
    expect(cheek[3]).toBeGreaterThan(245);
    expect(cheek[0]).toBeLessThan(170);
    expect(cheek[0]).toBeGreaterThan(60);
    // White inside the face isn't paper: it stays.
    expect(at(50, 60)[3]).toBeGreaterThan(245);
    expect(at(50, 60)[0]).toBeGreaterThan(cheek[0]);
    // The neck fades out, so the words can stand there.
    expect(at(60, 142)[3]).toBeLessThan(20);
  });
});
