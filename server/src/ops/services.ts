import type { Config } from "../config";
import { fragment, msg } from "../../../web/src/lib/sila/msg";
import { clamdAt, clamPing } from "../lib/scan";
import { engineHere } from "../reader/engine";
import type { Check } from "./status";

// The services uploads depend on, asked each minute, not only whether they are set (audit 228 KDR-12): the antivirus
// (clamd's PING) and the reader's OCR (its service's /health, or the engine on this machine). A service that doesn't
// answer turns its check red, and Sila's admin is told (ops/alerts.ts); a service not set has no check here (its
// setting is said on the monitoring page: status.ts launchSettings).

/** How long a service has to answer the monitoring. */
const ANSWER_MS = 5_000;

export async function servicesStatus(config: Config): Promise<Check[]> {
  const checks: Check[] = [];
  if (config.CLAMAV) {
    const ok = await clamPing(clamdAt(config.CLAMAV, ANSWER_MS));
    const w = fragment(msg(ok ? "ops.antivirusAnswers" : "ops.antivirusSilent"));
    checks.push({ name: "service:antivirus", ok, detail: w.en, ar: w.ar });
  }
  if (config.READER_OCR_URL || config.READER_OCR === "local") {
    const ok = config.READER_OCR_URL
      ? await fetch(new URL("/health", config.READER_OCR_URL), { signal: AbortSignal.timeout(ANSWER_MS) }).then((r) => r.ok, () => false)
      : await engineHere().catch(() => false);
    const w = fragment(msg(ok ? "ops.ocrAnswers" : "ops.ocrSilent"));
    checks.push({ name: "service:ocr", ok, detail: w.en, ar: w.ar });
  }
  return checks;
}
