// A short video of a QR code held up to a camera, as Chromium's fake camera plays it (--use-file-for-fake-video-capture):
// a Y4M file, 640×480, the code black on white in the middle of the frame.
const fs = require("fs");
const path = require("path");
const qrcode = require(path.resolve(__dirname, "../../../../node_modules/qrcode-generator"));

function qrVideo(text, file, { w = 640, h = 480, frames = 15 } = {}) {
  const q = qrcode(0, "M");
  q.addData(text); q.make();
  const n = q.getModuleCount(), quiet = 4, scale = Math.floor((Math.min(w, h) - 40) / (n + 2 * quiet));
  const side = (n + 2 * quiet) * scale, x0 = Math.floor((w - side) / 2), y0 = Math.floor((h - side) / 2);
  // luma: a grey background, the code with its white quiet zone; chroma neutral
  const Y = Buffer.alloc(w * h, 180);
  for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) {
    const r = Math.floor(y / scale) - quiet, c = Math.floor(x / scale) - quiet;
    Y[(y0 + y) * w + x0 + x] = r >= 0 && c >= 0 && r < n && c < n && q.isDark(r, c) ? 16 : 235;
  }
  const UV = Buffer.alloc((w / 2) * (h / 2), 128);
  const frame = Buffer.concat([Buffer.from("FRAME\n"), Y, UV, UV]);
  fs.writeFileSync(file, Buffer.concat([Buffer.from(`YUV4MPEG2 W${w} H${h} F15:1 Ip A1:1 C420jpeg\n`), ...Array(frames).fill(frame)]));
  return file;
}

module.exports = { qrVideo };
