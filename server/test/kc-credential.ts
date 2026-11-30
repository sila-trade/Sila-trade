import { hashRaw } from "@node-rs/argon2";

/** A password credential as Keycloak's argon2 provider writes one (Keycloak 24 and on: argon2id 1.3, 7 MiB, 5 passes),
 * for the tests of the sandbox's own sign-in (auth/keycloak-db.ts). */
export async function kcCredential(password: string, o: { memory?: number; iterations?: number } = {}) {
  const salt = Buffer.from("0123456789abcdef");
  const memory = o.memory ?? 7168, iterations = o.iterations ?? 5;
  const hash = await hashRaw(password, { salt, algorithm: 2 /* argon2id */, version: 1 /* 0x13 */, memoryCost: memory, timeCost: iterations, parallelism: 1, outputLen: 32 });
  return {
    secret_data: JSON.stringify({ value: hash.toString("base64"), salt: salt.toString("base64"), additionalParameters: {} }),
    credential_data: JSON.stringify({ hashIterations: iterations, algorithm: "argon2", additionalParameters: { hashLength: ["32"], memory: [String(memory)], type: ["id"], version: ["1.3"], parallelism: ["1"] } }),
  };
}
