import { connect } from "../src/db/client";
import { hashPassword, passwordProblem } from "../src/auth/passwords";

// A Sila staff account: `npm run admin:create -- name@example.com "Full Name" [username]` with ADMIN_PASSWORD set. It
// signs in to the Sila workspace (with the e-mail, or the username), adds the heads of customs posts and agencies, and
// verifies companies. Running it again for the same e-mail sets the name, username and password again.
const [email, name, username] = process.argv.slice(2);
const password = process.env.ADMIN_PASSWORD ?? "";
if (!email || !name) throw new Error('usage: admin:create <email> "<name>" [username] (ADMIN_PASSWORD in the environment)');
if (password.length < 8) throw new Error("ADMIN_PASSWORD: at least 8 characters");
if (!process.env.ALLOW_ANY_PASSWORD) { const problem = passwordProblem(password, email); if (problem) throw new Error(`ADMIN_PASSWORD: ${problem}`); }
const { pool, close } = await connect(process.env.DATABASE_URL!, (process.env.DB_DRIVER ?? "pg") as "pg" | "neon", 2);
const org = await pool.query("select id from orgs where kind = 'operator' limit 1");
if (!org.rows[0]) throw new Error("no Sila organisation: load the base scenario first (npm run db:seed -- base)");
const sila = org.rows[0].id as string;
const u = await pool.query<{ id: string }>(
  "insert into users (email, name, username, password_hash, email_verified_at) values ($1, $2, $3, $4, now()) on conflict ((lower(email))) do update set name = excluded.name, username = excluded.username, password_hash = excluded.password_hash, failed_logins = 0, locked_until = null returning id",
  [email.toLowerCase(), name, username?.toLowerCase() ?? null, await hashPassword(password)]);
const id = `p-${u.rows[0].id.slice(0, 8)}`;
const person = { id, org: sila, name: { en: name, ar: name }, role: { en: "Sila staff", ar: "فريق صلة" }, admin: true, email: email.toLowerCase() };
await pool.query("insert into people (id, data, org, email, user_id) values ($1, $2, $3, $4, $5) on conflict (id) do nothing", [id, person, sila, email.toLowerCase(), u.rows[0].id]);
console.log(`Sila staff account ready: ${email} (seat ${id})`);
await close();
