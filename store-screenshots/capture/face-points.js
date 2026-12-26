// The points of a face in a picture (shares of its width and height), found on this Mac with the app's own Swift code.
// camera.js makes the stand-in picture's scan.json with it. By hand, for a guide's drawing (docs/images.md "The scan's
// face"): node face-points.js ../../app/assets/guides/man/map/base.webp
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SOURCES = [path.join(HERE, '../../app/modules/face-tracking/ios/FacePoints.swift'), path.join(HERE, 'face-points/main.swift')];

export function facePoints(picture) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'face-points-'));
  try {
    const tool = path.join(dir, 'face-points');
    execFileSync('swiftc', ['-o', tool, ...SOURCES]);
    const points = JSON.parse(execFileSync(tool, [picture], { encoding: 'utf8' }));
    if (!points) throw new Error(`no face found in ${picture}`);
    return points;
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) console.log(JSON.stringify(facePoints(process.argv[2])));
