import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { readerSourcesHash } from "./reader-sources.mjs";

// The production bundle: the server and its scripts with the shared rules compiled in, dependencies left to
// node_modules, the migrations, Kuwait's tariff and the PDFs' fonts beside it.
const here = path.dirname(new URL(import.meta.url).pathname);
const root = path.resolve(here, "..");
const core = path.resolve(root, "../web/src/lib/sila");
const ledger = path.resolve(root, "../web/src/lib/ledger");
fs.rmSync(path.join(root, "dist"), { recursive: true, force: true });
await build({
  entryPoints: { main: "src/main.ts", "pdf-worker": "src/pdf/worker.ts", "opens-worker": "src/lib/opens-worker.ts", "scripts/seed": "scripts/seed.ts", "scripts/import-reference": "scripts/import-reference.ts", "scripts/create-admin": "scripts/create-admin.ts", "scripts/payment-reversal": "scripts/payment-reversal.ts", "scripts/demo-account": "scripts/demo-account.ts", "scripts/db-reset": "scripts/db-reset.ts", "scripts/ledger": "scripts/ledger.ts", "scripts/verify-proof": "scripts/verify-proof.ts", "scripts/dcsa": "scripts/dcsa.ts", "scripts/migrate": "src/db/migrate-cli.ts" },
  absWorkingDir: root, outdir: "dist", bundle: true, platform: "node", target: "node22", format: "esm", packages: "external", sourcemap: true,
  alias: { "@core": core, "@ledger": ledger },
  // (the reader's version: its sources' fingerprint, reader-sources.mjs)
  define: { __SILA_READER_SOURCES__: JSON.stringify(readerSourcesHash(root)) },
  banner: { js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" },
  logLevel: "info",
});
fs.mkdirSync(path.join(root, "dist/data"), { recursive: true });
fs.copyFileSync(path.resolve(root, "../web/public/data/kw-tariff.json"), path.join(root, "dist/data/kw-tariff.json"));
// the type Sila's PDFs are set in (pdf/text.ts)
fs.cpSync(path.join(root, "assets/fonts"), path.join(root, "dist/fonts"), { recursive: true });
// the list of throwaway mail domains the domain check reads (diligence/sources.ts listedThrowaway)
fs.copyFileSync(path.join(root, "assets/disposable-mail.txt"), path.join(root, "dist/disposable-mail.txt"));
// UN/LOCODE, for the places goods leave from
fs.cpSync(path.resolve(root, "../web/public/data/locode"), path.join(root, "dist/data/locode"), { recursive: true });
