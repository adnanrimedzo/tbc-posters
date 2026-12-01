// Removes the background from a photo (person or main subject) using Apple Vision, macOS 14+.
// Usage: swift cutout.swift <input image> <output.png>
// Exit codes: 0 ok, 2 can't read image, 3 no subject found. render.mjs falls back to a round portrait on failure.
import Foundation
import Vision
import CoreImage

let args = CommandLine.arguments
guard args.count == 3 else { fputs("usage: swift cutout.swift <in> <out.png>\n", stderr); exit(1) }
guard let image = CIImage(contentsOf: URL(fileURLWithPath: args[1]), options: [.applyOrientationProperty: true]) else {
  fputs("can't read \(args[1])\n", stderr); exit(2)
}
let handler = VNImageRequestHandler(ciImage: image)
let request = VNGenerateForegroundInstanceMaskRequest()
do {
  try handler.perform([request])
  guard let result = request.results?.first, !result.allInstances.isEmpty else { fputs("no subject found\n", stderr); exit(3) }
  let buffer = try result.generateMaskedImage(ofInstances: result.allInstances, from: handler, croppedToInstancesExtent: true)
  try CIContext().writePNGRepresentation(of: CIImage(cvPixelBuffer: buffer), to: URL(fileURLWithPath: args[2]),
                                         format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
} catch {
  fputs("\(error)\n", stderr); exit(4)
}
