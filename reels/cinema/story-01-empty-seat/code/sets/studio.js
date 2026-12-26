// A plain photo studio, to look at somebody.
export function studio(S, { key = '#FFE2C4', fill = '#8FB4FF', back = '#3A4A66' } = {}) {
  Object.assign(S.look, { sky: '#9DB2D6', ground: '#6A5048', skyK: 0.42, groundK: 0.26, back, backTop: '#22304A', exposure: 1.0, bloom: 0.5, vignette: 0.45, grain: 0.02, ao: 0.9, lens: 0.02, shutter: 0, box: { from: [-0.55, 0.62, -0.6], size: [0.42, 0.5], color: '#FFFFFF', k: 9 } });
  S.spot({ at: [-60, 70, -75], to: [0, 0, 0], color: key, k: 2.5, ref: 110, range: 500, angle: 0.5, edge: 0.3, soft: 7 });
  S.lamp({ at: [70, 10, -50], color: fill, k: 0.42, ref: 80, range: 400, shadow: false });
  S.spot({ at: [50, 60, 70], to: [0, 4, 0], color: '#FFF0DC', k: 3.0, ref: 90, range: 400, angle: 0.5, edge: 0.3, soft: 9 });
}
