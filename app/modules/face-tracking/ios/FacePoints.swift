import ImageIO
import Vision

/// Where the parts of the face are in one of the scan's own photos (docs/face-scan.md "The look"): the brows, eyes, nose,
/// lips and the edge of the face, found by Apple's Vision on the iPhone. The app uses them only to draw the scan's lines
/// and scores in the right places on that photo. They are found again each time a result is shown: never saved, never
/// sent, never measured or compared, and they can't tell who somebody is.
enum FacePoints {
  /// The picture's size in pixels and each part's points as shares (0–1) of it, from the top left; nil without a face.
  static func find(in url: URL) throws -> [String: Any]? {
    #if targetEnvironment(simulator)
    // Vision finds the face in the Simulator but puts its parts in the wrong places, so the stand-in camera picture
    // comes with its points, made on the Mac by the same request (docs/screenshots.md §4).
    return standIn()
    #else
    let request = VNDetectFaceLandmarksRequest()
    // The set of points the app knows (services/scanLook/facePoints.ts), also when a later iOS has another default.
    request.revision = VNDetectFaceLandmarksRequestRevision3
    request.constellation = .constellation76Points
    try VNImageRequestHandler(url: url, options: [:]).perform([request])
    // The biggest face: someone may be standing behind the user.
    guard let face = request.results?.max(by: { $0.boundingBox.height < $1.boundingBox.height }),
      let marks = face.landmarks,
      let size = pixelSize(of: url)
    else { return nil }
    let regions: [(String, VNFaceLandmarkRegion2D?)] = [
      ("contour", marks.faceContour),
      ("leftBrow", marks.leftEyebrow),
      ("rightBrow", marks.rightEyebrow),
      ("leftEye", marks.leftEye),
      ("rightEye", marks.rightEye),
      ("nose", marks.nose),
      ("noseCrest", marks.noseCrest),
      ("outerLips", marks.outerLips),
    ]
    var out: [String: Any] = ["width": Double(size.width), "height": Double(size.height)]
    for (name, region) in regions {
      // Vision counts from the bottom left.
      let points = region?.pointsInImage(imageSize: CGSize(width: 1, height: 1)) ?? []
      out[name] = points.map { [Double($0.x), Double(1 - $0.y)] }
    }
    return out
    #endif
  }

  #if targetEnvironment(simulator)
  private static func standIn() -> [String: Any]? {
    guard let documents = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask).first,
      let data = try? Data(contentsOf: documents.appendingPathComponent("SimulatorCamera/scan.json"))
    else { return nil }
    return (try? JSONSerialization.jsonObject(with: data)) as? [String: Any]
  }
  #else
  private static func pixelSize(of url: URL) -> CGSize? {
    guard let source = CGImageSourceCreateWithURL(url as CFURL, nil),
      let properties = CGImageSourceCopyPropertiesAtIndex(source, 0, nil) as? [CFString: Any],
      let width = properties[kCGImagePropertyPixelWidth] as? Double,
      let height = properties[kCGImagePropertyPixelHeight] as? Double
    else { return nil }
    return CGSize(width: width, height: height)
  }
  #endif
}
