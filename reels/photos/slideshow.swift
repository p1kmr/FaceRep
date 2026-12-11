// Makes slideshow.mp4 for a photo post: a short video that loops without a seam, like the 2020 TikTok slideshows.
// Picture 1, slide left to picture 2 (and any next ones), slide left back to picture 1. It ends on picture 1, so the
// loop back to the start can't be seen and viewers watch it again. Silent: the sound is added in TikTok (Commercial
// Music Library). Only macOS's own AVFoundation and Core Image; nothing is installed. render.mjs runs it:
//   swift reels/photos/slideshow.swift "<post output folder>"    reads 1.png, 2.png, ... writes slideshow.mp4
import AVFoundation
import CoreImage

let W = 1080, H = 1920, FPS = 30
let FIRST = 2.0   // seconds on picture 1 at the start: the hook
let SLIDE = 0.5   // each slide
let HOLD = 2.5    // each next picture (the app)
let END = 1.5     // picture 1 again before the loop: END + FIRST = one unbroken look at the hook
let BITRATE = 16_000_000

let dir = URL(fileURLWithPath: CommandLine.arguments[1])
var pictures: [CIImage] = []
while let img = CIImage(contentsOf: dir.appendingPathComponent("\(pictures.count + 1).png")) {
  guard Int(img.extent.width) == W, Int(img.extent.height) == H else { fatalError("\(pictures.count + 1).png is not \(W) x \(H)") }
  pictures.append(img)
}
guard pictures.count >= 2 else { fatalError("need 1.png and 2.png in \(dir.path)") }
let strip = pictures + [pictures[0]]

/** Where the strip is at time t: 0 = picture 1, 1 = picture 2, ... with an ease in and out on each slide. */
func position(_ t: Double) -> Double {
  var start = FIRST
  for i in 0..<(strip.count - 1) {
    if t < start { return Double(i) }
    if t < start + SLIDE {
      let x = (t - start) / SLIDE
      return Double(i) + (x < 0.5 ? 4 * x * x * x : 1 - pow(-2 * x + 2, 3) / 2)
    }
    start += SLIDE + (i + 1 < strip.count - 1 ? HOLD : END)
  }
  return Double(strip.count - 1)
}
let seconds = FIRST + Double(strip.count - 1) * SLIDE + Double(strip.count - 2) * HOLD + END
let frames = Int((seconds * Double(FPS)).rounded())

let out = dir.appendingPathComponent("slideshow.mp4")
let temp = dir.appendingPathComponent(".slideshow-making.mp4")
try? FileManager.default.removeItem(at: temp)
let writer = try! AVAssetWriter(outputURL: temp, fileType: .mp4)
let input = AVAssetWriterInput(mediaType: .video, outputSettings: [
  AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: W, AVVideoHeightKey: H,
  AVVideoCompressionPropertiesKey: [
    AVVideoAverageBitRateKey: BITRATE, AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
    AVVideoMaxKeyFrameIntervalKey: FPS, AVVideoExpectedSourceFrameRateKey: FPS,
  ],
  AVVideoColorPropertiesKey: [
    AVVideoColorPrimariesKey: AVVideoColorPrimaries_ITU_R_709_2,
    AVVideoTransferFunctionKey: AVVideoTransferFunction_ITU_R_709_2,
    AVVideoYCbCrMatrixKey: AVVideoYCbCrMatrix_ITU_R_709_2,
  ],
])
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [
  kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
  kCVPixelBufferWidthKey as String: W, kCVPixelBufferHeightKey as String: H,
])
writer.add(input)
writer.startWriting()
writer.startSession(atSourceTime: .zero)

let ci = CIContext()
let frame = CGRect(x: 0, y: 0, width: W, height: H)
let black = CIImage(color: .black).cropped(to: frame)
for n in 0..<frames {
  let t = Double(n) / Double(FPS)
  let p = position(t)
  var img = black
  for (i, pic) in strip.enumerated() where abs(Double(i) - p) < 1 {
    img = pic.transformed(by: CGAffineTransform(translationX: (Double(i) - p) * Double(W), y: 0)).composited(over: img)
  }
  // Motion blur while sliding, as long as the move this frame (like the 2020 slides).
  let move = abs(position(t + 1 / Double(FPS)) - p) * Double(W)
  if move > 1 {
    img = img.clampedToExtent().applyingFilter("CIMotionBlur", parameters: [kCIInputRadiusKey: move * 0.35, kCIInputAngleKey: 0])
      .cropped(to: frame)
  }
  while !input.isReadyForMoreMediaData { usleep(2000) }
  var buffer: CVPixelBuffer?
  CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &buffer)
  ci.render(img, to: buffer!, bounds: frame, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
  adaptor.append(buffer!, withPresentationTime: CMTime(value: CMTimeValue(n), timescale: CMTimeScale(FPS)))
}
input.markAsFinished()
let done = DispatchSemaphore(value: 0)
writer.finishWriting { done.signal() }
done.wait()
guard writer.status == .completed else { fatalError("slideshow.mp4 failed: \(String(describing: writer.error))") }
try? FileManager.default.removeItem(at: out)
try! FileManager.default.moveItem(at: temp, to: out)
print(String(format: "slideshow.mp4: %.1f s, %d pictures", seconds, pictures.count))
