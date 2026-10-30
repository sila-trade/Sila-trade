import { crc32 } from "node:zlib";

// A ZIP archive written as it goes, each entry stored as it is (PDFs and images are compressed already): its local
// header, its bytes, and at the end the central directory. Names are UTF-8 (Arabic names open as written). Up to 4 GB
// and 65,535 entries, which a company's export stays well under (routes/company.ts caps it).

type Entry = { name: Buffer; crc: number; size: number; offset: number; time: number; date: number };

const dos = (d: Date) => ({
  time: (d.getUTCHours() << 11) | (d.getUTCMinutes() << 5) | Math.floor(d.getUTCSeconds() / 2),
  date: ((d.getUTCFullYear() - 1980) << 9) | ((d.getUTCMonth() + 1) << 5) | d.getUTCDate(),
});

export class Zip {
  private entries: Entry[] = [];
  private offset = 0;
  private names = new Set<string>();
  constructor(private write: (b: Buffer) => Promise<void>) {}

  /** The name as given, made unique in the archive ("x.pdf", then "x (2).pdf"), with no path that climbs out of it. */
  private unique(name: string) {
    const clean = name.split("/").map((p) => p.replace(/[\u0000-\u001f\\:*?"<>|]/g, "_").replace(/^\.+$/, "_").trim().slice(0, 120) || "_").join("/");
    let n = clean, k = 1;
    const dot = clean.lastIndexOf("."), slash = clean.lastIndexOf("/");
    const [stem, ext] = dot > slash + 1 ? [clean.slice(0, dot), clean.slice(dot)] : [clean, ""];
    while (this.names.has(n.toLowerCase())) n = `${stem} (${++k})${ext}`;
    this.names.add(n.toLowerCase());
    return n;
  }

  async add(name: string, data: Buffer, at = new Date()) {
    if (this.entries.length >= 65_535 || this.offset + data.length > 0xffff_fff0) throw new Error("the archive is full");
    const n = Buffer.from(this.unique(name), "utf8"), { time, date } = dos(at), crc = crc32(data);
    const h = Buffer.alloc(30);
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x0800, 6); h.writeUInt16LE(0, 8);
    h.writeUInt16LE(time, 10); h.writeUInt16LE(date, 12); h.writeUInt32LE(crc, 14); h.writeUInt32LE(data.length, 18);
    h.writeUInt32LE(data.length, 22); h.writeUInt16LE(n.length, 26); h.writeUInt16LE(0, 28);
    this.entries.push({ name: n, crc, size: data.length, offset: this.offset, time, date });
    await this.write(Buffer.concat([h, n]));
    await this.write(data);
    this.offset += h.length + n.length + data.length;
  }

  async end() {
    const dir = this.entries.map((e) => {
      const c = Buffer.alloc(46);
      c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0x0800, 8); c.writeUInt16LE(0, 10);
      c.writeUInt16LE(e.time, 12); c.writeUInt16LE(e.date, 14); c.writeUInt32LE(e.crc, 16); c.writeUInt32LE(e.size, 20); c.writeUInt32LE(e.size, 24);
      c.writeUInt16LE(e.name.length, 28); c.writeUInt32LE(e.offset, 42);
      return Buffer.concat([c, e.name]);
    });
    const size = dir.reduce((s, b) => s + b.length, 0);
    const end = Buffer.alloc(22);
    end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(this.entries.length, 8); end.writeUInt16LE(this.entries.length, 10);
    end.writeUInt32LE(size, 12); end.writeUInt32LE(this.offset, 16);
    await this.write(Buffer.concat([...dir, end]));
  }
}
