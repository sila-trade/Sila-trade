import { createHash, generateKeyPairSync, verify } from "node:crypto";
import type { FastifyInstance } from "fastify";
import forge from "node-forge";
import type { Pool } from "pg";
import { PDFDocument } from "pdf-lib";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resetEnv } from "@core/env";
import { buildApp } from "../src/app";
import { createSession } from "../src/auth/sessions";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { loadConfig } from "../src/config";
import { finish, sealFrom } from "../src/pdf/seal";
import { freshDb } from "./db";

// Sila's seal on the PDFs it makes: with a certificate set, each PDF carries a standard signature (PKCS#7, detached,
// SHA-256) over all its bytes but the signature itself, so any PDF reader can check a copy without asking Sila. The
// same PDF seals to the same bytes, so the fingerprint Sila keeps still names it.

/** a key and a self-signed certificate in a PKCS#12 file, as a provider would issue one */
function certificate(passphrase: string) {
  const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const key = forge.pki.privateKeyFromPem(privateKey.export({ type: "pkcs1", format: "pem" }) as string);
  const cert = forge.pki.createCertificate();
  cert.publicKey = forge.pki.publicKeyFromPem(publicKey.export({ type: "spki", format: "pem" }) as string);
  cert.serialNumber = "01";
  cert.validity.notBefore = new Date("2026-01-01T00:00:00Z");
  cert.validity.notAfter = new Date("2036-01-01T00:00:00Z");
  const subject = [{ name: "commonName", value: "Sila test seal" }, { name: "countryName", value: "KW" }];
  cert.setSubject(subject); cert.setIssuer(subject);
  cert.sign(key, forge.md.sha256.create());
  const p12 = forge.pkcs12.toPkcs12Asn1(key, [cert], passphrase, { algorithm: "aes256" });
  return { base64: Buffer.from(forge.asn1.toDer(p12).getBytes(), "binary").toString("base64"), pem: forge.pki.certificateToPem(cert) };
}

/** check a sealed PDF the way a reader does: the bytes the signature covers, their digest, the signature, the signer */
function checkSeal(pdf: Buffer, pem: string) {
  const m = /\/ByteRange\s*\[\s*(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s*\]/.exec(pdf.toString("latin1"));
  expect(m).not.toBeNull();
  const [a, b, c, d] = m!.slice(1).map(Number);
  expect(a).toBe(0);
  expect(c + d).toBe(pdf.length); // everything but the signature itself
  const covered = Buffer.concat([pdf.subarray(a, a + b), pdf.subarray(c, c + d)]);
  const hex = pdf.subarray(a + b + 1, c - 1).toString("latin1"); // between < and >
  // the signature is padded with zeros to its reserved space (forge reads past them with parseAllBytes off)
  const fromDer = forge.asn1.fromDer as unknown as (b: forge.util.ByteStringBuffer, o: { parseAllBytes: boolean }) => forge.asn1.Asn1;
  const p7 = fromDer(forge.util.createBuffer(Buffer.from(hex, "hex").toString("binary")), { parseAllBytes: false });
  const signed = (p7.value as forge.asn1.Asn1[])[1].value as forge.asn1.Asn1[];
  const body = signed[0].value as forge.asn1.Asn1[];
  const certs = body.find((x) => x.tagClass === forge.asn1.Class.CONTEXT_SPECIFIC && x.type === 0)!.value as forge.asn1.Asn1[];
  const signer = ((body[body.length - 1].value as forge.asn1.Asn1[])[0]).value as forge.asn1.Asn1[];
  const attrs = signer.find((x) => x.tagClass === forge.asn1.Class.CONTEXT_SPECIFIC && x.type === 0)!;
  const attr = (oid: string) => (attrs.value as forge.asn1.Asn1[]).find((x) => forge.asn1.derToOid((x.value as forge.asn1.Asn1[])[0].value as string) === oid);
  const digest = ((attr(forge.pki.oids.messageDigest)!.value as forge.asn1.Asn1[])[1].value as forge.asn1.Asn1[])[0].value as string;
  expect(Buffer.from(digest, "binary").toString("hex")).toBe(createHash("sha256").update(covered).digest("hex"));
  // the signature is over the signed attributes as a SET
  const set = forge.asn1.toDer(forge.asn1.create(forge.asn1.Class.UNIVERSAL, forge.asn1.Type.SET, true, attrs.value as forge.asn1.Asn1[])).getBytes();
  const signature = signer[signer.length - 1].value as string;
  expect(verify("sha256", Buffer.from(set, "binary"), pem, Buffer.from(signature, "binary"))).toBe(true);
  return forge.pki.certificateFromAsn1(certs[0]).subject.getField("CN").value as string;
}

describe("the seal", () => {
  const passphrase = "test-passphrase";
  const cert = certificate(passphrase);

  it("is off without a certificate, and a certificate that does not open is refused at start", () => {
    expect(sealFrom({ SEAL_NAME: "Sila" })).toBeNull();
    expect(() => sealFrom({ SEAL_P12: cert.base64, SEAL_PASSPHRASE: "wrong", SEAL_NAME: "Sila" })).toThrow(/SEAL_P12/);
    expect(() => sealFrom({ SEAL_P12: Buffer.from("not a certificate").toString("base64"), SEAL_NAME: "Sila" })).toThrow(/SEAL_P12/);
  });

  it("signs the whole PDF so a reader can check it on its own, the same bytes each time", async () => {
    const seal = sealFrom({ SEAL_P12: cert.base64, SEAL_PASSPHRASE: passphrase, SEAL_NAME: "Sila" })!;
    const make = async () => {
      const pdf = await PDFDocument.create({ updateMetadata: false });
      pdf.addPage([595, 842]);
      const at = new Date("2026-04-14T09:30:00Z");
      pdf.setCreationDate(at); pdf.setModificationDate(at);
      return Buffer.from(await finish(pdf, seal, at, "Sila made this document set from the documents in it"));
    };
    const one = await make(), two = await make();
    expect(checkSeal(one, cert.pem)).toBe("Sila test seal");
    expect(createHash("sha256").update(two).digest("hex")).toBe(createHash("sha256").update(one).digest("hex"));
    expect(one.toString("latin1")).toMatch(/\/SubFilter\s*\/adbe\.pkcs7\.detached/);
    expect((await PDFDocument.load(one)).getPageCount()).toBe(1);
  });
});

describe("Sila's PDFs, sealed", () => {
  const passphrase = "test-passphrase";
  const cert = certificate(passphrase);
  let pool: Pool, close: () => Promise<void>, app: FastifyInstance;

  beforeAll(async () => {
    resetEnv();
    ({ pool, close } = await freshDb());
    installServerEnv();
    loadTariffFile(tariffPath());
    await loadScenario(pool, "demo");
    app = await buildApp(loadConfig({ ...process.env, SEAL_P12: cert.base64, SEAL_PASSPHRASE: passphrase }), pool);
  });
  afterAll(async () => { await app.close(); await close(); });

  it("the filing package goes out sealed, and its fingerprint is the sealed file's", async () => {
    const user = (await pool.query<{ id: string }>("insert into users (email, name, email_verified_at) values ('k@seal.example', 'k', now()) returning id")).rows[0].id;
    await pool.query("update people set user_id = $1 where id = 'p-khalid'", [user]);
    const token = (await createSession(pool, user, { mfaDone: true, person: "p-khalid" })).token;
    const r = await app.inject({ method: "GET", url: "/api/files/SF-26-0412/package", cookies: { sila_session: token } });
    expect(r.statusCode).toBe(200);
    expect(checkSeal(r.rawPayload, cert.pem)).toBe("Sila test seal");
    const sha = createHash("sha256").update(r.rawPayload).digest("hex");
    expect((await app.inject({ method: "GET", url: `/api/verify?q=${sha}` })).json()).toMatchObject({ by: "package" });
  });
});
