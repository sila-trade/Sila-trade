import { connect } from "../src/db/client";
import { passwordProblem } from "../src/auth/passwords";
import { createStaff } from "../src/auth/staff";

// A Sila staff account: `npm run admin:create -- name@example.com "Full Name" [username]` with ADMIN_PASSWORD set. It
// signs in to the Sila workspace (with the e-mail, or the username), adds the heads of customs posts and agencies, and
// verifies companies. Running it again for the same e-mail sets the name, username and password again.
const [email, name, username] = process.argv.slice(2);
const password = process.env.ADMIN_PASSWORD ?? "";
if (!email || !name) throw new Error('usage: admin:create <email> "<name>" [username] (ADMIN_PASSWORD in the environment)');
if (password.length < 8) throw new Error("ADMIN_PASSWORD: at least 8 characters");
if (!process.env.ALLOW_ANY_PASSWORD) { const problem = passwordProblem(password, email); if (problem) throw new Error(`ADMIN_PASSWORD: ${problem}`); }
const { pool, close } = await connect(process.env.DATABASE_URL!, (process.env.DB_DRIVER ?? "pg") as "pg" | "neon", 2);
const id = await createStaff(pool, { email, name, username, password });
console.log(`Sila staff account ready: ${email} (seat ${id})`);
await close();
