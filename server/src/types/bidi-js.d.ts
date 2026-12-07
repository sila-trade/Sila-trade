// bidi-js ships no types: the two calls Sila's PDFs use (pdf/text.ts).
declare module "bidi-js" {
  type Bidi = {
    getEmbeddingLevels(text: string, direction?: "ltr" | "rtl" | "auto"): { levels: Uint8Array; paragraphs: { start: number; end: number; level: number }[] };
    getMirroredCharacter(ch: string): string | null;
  };
  export default function bidiFactory(): Bidi;
}
