import { z } from "zod";

// Every setting the server reads, checked once at start. Secrets come from the environment only (docs/adr/0006).

const bool = z.union([z.boolean(), z.string()]).transform((v) => v === true || v === "true" || v === "1");

const Schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().default(8080),
  HOST: z.string().default("0.0.0.0"),
  DATABASE_URL: z.string().min(1),
  DB_DRIVER: z.enum(["pg", "neon"]).default("pg"),
  DB_POOL: z.coerce.number().int().default(10),
  APP_SECRET: z.string().min(32, "APP_SECRET must be at least 32 characters"),
  PUBLIC_URL: z.string().url().default("http://localhost:8080"),
  WEB_ROOT: z.string().optional(),
  MAIL_TRANSPORT: z.enum(["log", "smtp"]).default("log"),
  MAIL_FROM: z.string().default("Sila <no-reply@sila.example>"),
  SMTP_URL: z.string().optional(),
  TEST_ROUTES: bool.default(false),
  ROLE: z.enum(["all", "web", "worker"]).default("all"),
  TARIFF_FILE: z.string().optional(),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("info"),
});

export type Config = z.infer<typeof Schema> & { secure: boolean };

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const parsed = Schema.safeParse(env);
  if (!parsed.success) {
    const lines = parsed.error.issues.map((i) => `  ${i.path.join(".")}: ${i.message}`).join("\n");
    throw new Error(`Configuration is incomplete:\n${lines}`);
  }
  const c = parsed.data;
  if (c.NODE_ENV === "production" && c.TEST_ROUTES) throw new Error("TEST_ROUTES is refused in production");
  if (c.MAIL_TRANSPORT === "smtp" && !c.SMTP_URL) throw new Error("MAIL_TRANSPORT=smtp needs SMTP_URL");
  return { ...c, secure: c.PUBLIC_URL.startsWith("https://") };
}
