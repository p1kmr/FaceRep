// A head seen from the side moving as one solid piece (042: "face a little forward, chin a little down"). The face is never bent:
// only the neck between the jaw and the collar is, in thin bands that take over the move bit by bit. The shirt stays still.

const BANDS = 64;
// nod(pic, spec, move): a canvas with the head moved. The picture faces right.
//   spec: { w: the canvas' width (wider than the picture: its plain right edge is stretched into the rest, so he has room to come
//     forward), sky: how much of that edge is plain, slope: the slant of the collar line, jaw / collar: y - slope * x of the lines
//     where the head ends and the shirt begins, pivot: [x, y] the head tips around }
//   move: { dx: px forward, tip: radians, chin down }
export function nod(pic, { w, sky, slope, jaw, collar, pivot }, { dx = 0, tip = 0 }) {
  const pw = pic.naturalWidth || pic.width, h = pic.naturalHeight || pic.height;
  const cv = Object.assign(document.createElement('canvas'), { width: w, height: h }), c = cv.getContext('2d');
  const put = () => {
    c.drawImage(pic, 0, 0);
    c.drawImage(pic, pw - sky, 0, sky, h, pw - 1, 0, w - pw + 200, h);
    c.drawImage(pic, 0, 0, 8, h, -300, 0, 301, h); // what comes in from behind him as he moves forward
  };
  put();
  if (!dx && !tip) return cv;
  const step = (collar - jaw) / BANDS, line = (o, x) => o + slope * x;
  for (let i = BANDS; i >= 0; i--) { // from the collar up; the last one is the whole head
    const x = 1 - i / BANDS, k = x * x * (3 - 2 * x), top = i ? jaw + (i - 1) * step - 2 : -4000, bottom = jaw + i * step + 2;
    c.save();
    c.translate(dx * k + pivot[0], pivot[1]);
    c.rotate(tip * k);
    c.translate(-pivot[0], -pivot[1]);
    c.beginPath();
    c.moveTo(-300, line(top, -300));
    c.lineTo(w + 300, line(top, w + 300));
    c.lineTo(w + 300, line(bottom, w + 300));
    c.lineTo(-300, line(bottom, -300));
    c.clip();
    put();
    c.restore();
  }
  return cv;
}
