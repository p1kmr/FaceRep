// The loop back into the cover.

import { clamp } from '/page/explain.js';

// Wraps a reel's frame(c, t, img): in the last `fade` seconds the frame fades into the cover (frame 0), so the replay
// starts where it ended (023's LOOP).
export function looped(frame, seconds, fade = 0.3) {
  let cover = null;
  return (c, t, img) => {
    c.save();
    frame(c, t, img);
    const back = clamp((t - (seconds - fade)) / fade);
    if (back > 0) {
      if (!cover) {
        cover = Object.assign(document.createElement('canvas'), { width: 1080, height: 1920 });
        frame(cover.getContext('2d'), 0, img);
      }
      c.globalAlpha = back;
      c.drawImage(cover, 0, 0);
    }
    c.restore();
  };
}
