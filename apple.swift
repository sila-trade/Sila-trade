// A paragraph laid out by Apple's own text system (CoreText, as Pages and TextEdit export a PDF), then copied with PDFKit.
import Foundation
import CoreText
import PDFKit
import AppKit

let text = "Sila is a trade and customs platform. It puts everyone around a shipment into one ecosystem: importers, exporters, forwarders, shipping agents, brokers, banks, customs and the authorities that approve imports."
let url = URL(fileURLWithPath: "apple.pdf")
var box = CGRect(x: 0, y: 0, width: 612, height: 792)
let ctx = CGContext(url as CFURL, mediaBox: &box, nil)!
ctx.beginPDFPage(nil)
let attr = NSAttributedString(string: text, attributes: [.font: NSFont(name: "Helvetica", size: 14)!])
let setter = CTFramesetterCreateWithAttributedString(attr)
let path = CGPath(rect: CGRect(x: 72, y: 500, width: 300, height: 220), transform: nil)
let frame = CTFramesetterCreateFrame(setter, CFRange(location: 0, length: 0), path, nil)
CTFrameDraw(frame, ctx)
ctx.endPDFPage()
ctx.closePDF()
let doc = PDFDocument(url: url)!
let page = doc.page(at: 0)!
let lines = (CTFrameGetLines(frame) as! [CTLine]).count
let all = page.selection(for: page.bounds(for: .mediaBox))?.string ?? ""
let result: [String: Any] = ["linesLaidOut": lines, "copied": all, "pastesWhole": !all.trimmingCharacters(in: .whitespacesAndNewlines).contains("\n")]
FileHandle.standardOutput.write(try JSONSerialization.data(withJSONObject: result, options: [.sortedKeys]))
