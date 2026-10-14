// An e-mail goes once. When the provider may have taken a message although no answer came back (the connection broke
// after the request went out, or the answer never came), sending it again could deliver it twice: it is kept as
// `unsure` for Sila's admin and never sent again. Only a refusal from the provider, or a connection that never opened,
// is tried again later.

/** A message the provider may have taken: not to be sent again. */
export class MaybeSent extends Error {}

/** Connection failures that prove nothing went: no address, nobody listening, no route, no secure handshake. */
const NOT_CONNECTED = new Set(["ENOTFOUND", "EAI_AGAIN", "ECONNREFUSED", "ENETUNREACH", "EHOSTUNREACH", "UND_ERR_CONNECT_TIMEOUT",
  "CERT_HAS_EXPIRED", "DEPTH_ZERO_SELF_SIGNED_CERT", "SELF_SIGNED_CERT_IN_CHAIN", "UNABLE_TO_VERIFY_LEAF_SIGNATURE", "ERR_TLS_CERT_ALTNAME_INVALID"]);

/** The one request that hands a message to the provider; a failure once the connection is open is MaybeSent. */
export async function sendOnce(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch (e) {
    const err = e as Error & { cause?: { code?: string } };
    const code = err.cause?.code;
    const lost = err.name === "TimeoutError" || err.name === "AbortError" || (err.message === "fetch failed" && !NOT_CONNECTED.has(code ?? ""));
    if (lost) throw new MaybeSent(`No answer from the provider (${code ?? err.name}): it may have gone, so it isn't sent again`);
    throw e;
  }
}
