import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import type { Pool } from "pg";
import { isHex32, verifyChain, type EventBody } from "@ledger/index";
import { hit, LIMITS } from "../auth/ratelimit";
import type { Config } from "../config";
import { HttpError } from "../core/execute";
import { sendError, who } from "../http/caller";
import { buildBatch, listBatches, proofForEvent, proofsForFile } from "../ledger/batch";
import { checkLedger } from "../ledger/check";
import { anchoringFrom, anchorPending } from "../ledger/anchor";

// The evidence ledger over HTTP. Proofs and batches are public: whoever holds a file can check it without an account
// and without trusting Sila (research/23 §8.4); a proof names ids and hashes, never names or content. A file's whole
// history is for the file's own parties; the integrity check and building a batch on demand are Sila's.

export function ledgerRoutes(app: FastifyInstance, pool: Pool, config: Config) {
  const route = (method: "GET" | "POST", url: string, handler: (req: FastifyRequest, reply: FastifyReply) => Promise<unknown>) =>
    app.route({ method, url, handler: async (req, reply) => { try { return await handler(req, reply); } catch (e) { return sendError(reply, e); } } });
  const limited = async (req: FastifyRequest) => { if (!(await hit(pool, LIMITS.proof(req.ip)))) throw new HttpError(429, "too_many_attempts"); };
  const admin = async (req: FastifyRequest) => {
    const w = await who(pool, config, req, { write: req.method === "POST" });
    if (w.kind !== "seat" || w.viewer.kind !== "seat" || w.viewer.ws !== "admin") throw new HttpError(403, "forbidden");
    return w;
  };

  /** Every event that records a file with this SHA-256, each with its Merkle proof once batched. */
  route("GET", "/api/ledger/proof", async (req) => {
    await limited(req);
    const file = String((req.query as { file?: string }).file ?? "").toLowerCase();
    if (!isHex32(file)) throw new HttpError(422, "invalid", "file is a SHA-256 in hex");
    return { file, proofs: await proofsForFile(pool, file) };
  });

  route("GET", "/api/ledger/event/:hash", async (req) => {
    await limited(req);
    const hash = (req.params as { hash: string }).hash;
    if (!isHex32(hash)) throw new HttpError(404, "not_found");
    const p = await proofForEvent(pool, hash);
    if (!p) throw new HttpError(404, "not_found");
    return p;
  });

  /** Where the anchors are, and a public node to ask about them without going through Sila. */
  route("GET", "/api/ledger/chain", async () => ({
    chainId: config.ANCHOR_CHAIN_ID ?? null, contract: config.ANCHOR_CONTRACT ?? null,
    rpc: config.ANCHOR_PUBLIC_RPC_URL ?? null, explorer: config.ANCHOR_EXPLORER_URL ?? null,
  }));

  /** The batches, newest first: their roots, links and anchors. */
  route("GET", "/api/ledger/batches", async (req) => {
    await limited(req);
    const before = Number((req.query as { before?: string }).before) || undefined;
    return { batches: await listBatches(pool, before) };
  });

  /** A file's (or company's) history, link by link, for its own parties and Sila. */
  route("GET", "/api/ledger/history/:chain", async (req) => {
    const chain = (req.params as { chain: string }).chain;
    const m = /^(file|org):([\w.-]{1,80})$/.exec(chain);
    if (!m) throw new HttpError(404, "not_found");
    const w = await who(pool, config, req);
    const v = w.viewer;
    let ok = v.kind === "seat" && v.ws === "admin";
    if (!ok && m[1] === "org") ok = v.org === m[2];
    if (!ok && m[1] === "file") {
      if (v.kind === "link") ok = v.shipment === m[2];
      else {
        const where = v.ws === "customs" ? "shared and ($2::text is null or post = $2)" : v.ws === "agency" ? "$2 = any(agency_orgs) and shared" : "$2 = any(parties)";
        ok = !!(await pool.query(`select 1 from shipments where id = $1 and ${where}`, [m[2], v.ws === "customs" ? v.post ?? null : v.org])).rowCount;
      }
    }
    if (!ok) throw new HttpError(404, "not_found");
    const events = (await pool.query<{ hash: string; body: EventBody; batch: number | null }>("select hash, body, batch from ledger_events where chain = $1 order by n", [chain])).rows;
    return { chain, events, verified: verifyChain(events) };
  });

  route("GET", "/api/ledger/check", async (req) => {
    await admin(req);
    const chain = (req.query as { chain?: string }).chain;
    return checkLedger(pool, chain ? { chain } : {});
  });

  route("POST", "/api/ledger/batch", async (req) => {
    await admin(req);
    return { batch: await buildBatch(pool) };
  });

  /** Anchor the built batches now, rather than at the next round. */
  route("POST", "/api/ledger/anchor", async (req) => {
    await admin(req);
    const a = anchoringFrom(config);
    if (!a) throw new HttpError(409, "anchoring_off", "anchoring isn't configured");
    return { anchored: await anchorPending(pool, a) };
  });
}
