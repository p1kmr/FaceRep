// Pictures drawn with the pen (faces, labels, a newspaper) that lie on 3D shapes. Each has a key; a new key is drawn once and sent
// to the renderer. picture({ key, w, h, draw(c), rect: [x, y, wide, tall], mode, glow }): rect is where it lies on the shape, in the
// shape's own centimeters. mode 'front' (on its -z side), 'round' (round a can; x and wide are in radians, 0 is the front), 'floor' (x and z).

const MODES = { front: 1, round: 2, floor: 3, head: 4 }, SLOTS = 60, WIGS = 46;
export const picture = ({ mode = 'front', ...rest }) => ({ ...rest, mode: MODES[mode] });

export class Pictures {
  constructor(createCanvas, send, sendHair) { Object.assign(this, { createCanvas, send, sendHair, wigs: new Map(), wigUsed: Array(WIGS).fill(-1), slots: new Map(), used: Array(SLOTS).fill(-1), now: 0 }); }
  /** Strands of hair: grown once for each key, then kept by the renderer. */
  wig({ key, grow }) {
    this.now++;
    const has = this.wigs.get(key);
    if (has !== undefined) { this.wigUsed[has] = this.now; return has; }
    const free = this.wigUsed.indexOf(Math.min(...this.wigUsed));
    for (const [k, s] of this.wigs) if (s === free) this.wigs.delete(k);
    this.wigs.set(key, free);
    this.wigUsed[free] = this.now;
    this.sendHair(free, grow());
    return free;
  }
  slot({ key, w, h, draw }) {
    this.now++;
    const has = this.slots.get(key);
    if (has !== undefined) { this.used[has] = this.now; return has; }
    const free = this.used.indexOf(Math.min(...this.used));
    for (const [k, s] of this.slots) if (s === free) this.slots.delete(k);
    this.slots.set(key, free);
    this.used[free] = this.now;
    const cv = this.createCanvas(w, h), c = cv.getContext('2d');
    draw(c);
    this.send(free, w, h, c.getImageData(0, 0, w, h).data);
    return free;
  }
}
