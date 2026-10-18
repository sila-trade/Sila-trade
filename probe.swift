// Apple PDFKit (as on iPhone and Mac): what a drag selection across a paragraph copies, and how it splits into lines.
import Foundation
import PDFKit

struct LineProbe: Codable { let from: [Double]; let to: [Double]; let text: String }
struct Probe: Codable { let pdf: String; let page: Int; let name: String; let expect: String; let from: [Double]; let to: [Double]; let lines: [LineProbe] }

let dir = CommandLine.arguments[1]
var docs: [String: PDFDocument] = [:]
func doc(_ name: String) -> PDFDocument? {
    if let d = docs[name] { return d }
    let d = PDFDocument(url: URL(fileURLWithPath: dir + "/" + name))
    docs[name] = d
    return d
}
func pt(_ a: [Double]) -> CGPoint { return CGPoint(x: a[0], y: a[1]) }

var results: [[String: Any]] = []
let files = try FileManager.default.contentsOfDirectory(atPath: dir).filter { $0.hasSuffix(".json") }.sorted()
for f in files {
    let data = try Data(contentsOf: URL(fileURLWithPath: dir + "/" + f))
    let probes = try JSONDecoder().decode([Probe].self, from: data)
    for p in probes {
        guard let d = doc(p.pdf), let page = d.page(at: p.page) else {
            results.append(["pdf": p.pdf, "name": p.name, "error": "no page"])
            continue
        }
        let sel = page.selection(from: pt(p.from), to: pt(p.to))
        var lines: [[String: Any]] = []
        for l in p.lines {
            let drag = page.selection(from: pt(l.from), to: pt(l.to))?.string ?? ""
            let mid = CGPoint(x: (l.from[0] + l.to[0]) / 2, y: l.from[1])
            let tapLine = page.selectionForLine(at: mid)?.string ?? ""
            let word = page.selectionForWord(at: CGPoint(x: l.from[0] + 4, y: l.from[1]))?.string ?? ""
            lines.append(["want": l.text, "drag": drag, "tapLine": tapLine, "word": word])
        }
        var r: [String: Any] = ["pdf": p.pdf, "page": p.page, "name": p.name, "expect": p.expect,
                                "got": sel?.string ?? "", "attr": sel?.attributedString?.string ?? "",
                                "byLine": (sel?.selectionsByLine() ?? []).map { $0.string ?? "" }, "lines": lines]
        if p.pdf == "synthetic.pdf" || p.pdf == "tagged.pdf" { r["pageString"] = page.string ?? "" }
        results.append(r)
    }
}
let out = try JSONSerialization.data(withJSONObject: results, options: [.sortedKeys])
FileHandle.standardOutput.write(out)
