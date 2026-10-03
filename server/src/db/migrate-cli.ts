import { connect } from "./client";
import { migrate } from "./migrate";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");
const driver = (process.env.DB_DRIVER ?? "pg") as "pg" | "neon";
const { db, close } = await connect(url, driver, 1);
await migrate(db, driver);
console.log("migrations applied");
await close();
