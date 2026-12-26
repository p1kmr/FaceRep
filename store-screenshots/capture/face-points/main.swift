// Where the parts of the face are in a picture, found on a Mac by the app's own code (app/modules/face-tracking/ios/
// FacePoints.swift, compiled in by face-points.js). For pictures the app can't read by itself: the Simulator's stand-in
// camera picture (scan.json, docs/screenshots.md §4) and the guides' drawings (docs/images.md "The scan's face").
import Foundation

guard let found = try FacePoints.find(in: URL(fileURLWithPath: CommandLine.arguments[1])) else {
  print("null")
  exit(0)
}
print(String(decoding: try JSONSerialization.data(withJSONObject: found, options: [.sortedKeys]), as: UTF8.self))
