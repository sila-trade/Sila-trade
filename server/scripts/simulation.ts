import { loadConfig } from "../src/config";
import { connect } from "../src/db/client";
import { installServerEnv } from "../src/core/env";
import { sandboxOn } from "../src/auth/sandbox";
import { startSimulation } from "../src/ops/simulation";
import { getStartingPoint, restoreStartingPoint, SIMULATION } from "../src/ops/starting-points";

// The workflow simulation, in a sandbox (docs/adr/0017). `start` puts in its imaginary parties (a trading company, a
// customs brokerage, the heads at customs' posts and the agencies: one person each, no files) and saves Sila as it then
// stands as the simulation's start; Sila's admin must exist already (npm run admin:create). Sila's admin deletes the
// simulation from the sandbox page, or here with `delete`: everything done since goes and the parties are back as they
// started. `show` says when the start was saved.
//
//   npm run simulation -- start | delete | show

const what = process.argv[2];
if (!["start", "delete", "show"].includes(what ?? "")) throw new Error("usage: npm run simulation -- start | delete | show");
const config = loadConfig();
installServerEnv();
if (!sandboxOn(config)) throw new Error("the workflow simulation is for a sandbox (SANDBOX=on)");
const { pool, close } = await connect(config.DATABASE_URL, config.DB_DRIVER, 2);
try {
  if (what === "start") {
    const { added, start } = await startSimulation(pool, config);
    console.log(added.length ? `Parties added: ${added.join(", ")}` : "The parties were in already");
    console.log(`The simulation's start is saved: ${start.tables} tables, ${start.rows} rows, at ${new Date(start.at).toISOString()}`);
  } else if (what === "delete") {
    const done = await restoreStartingPoint(pool, config, SIMULATION);
    if (!done) throw new Error("no start saved: run `npm run simulation -- start` first");
    console.log(`The simulation is deleted: Sila is back at its start (${new Date(done.at).toISOString()}); ${done.removed} sign-ins made since removed`);
  } else {
    const sp = await getStartingPoint(pool, SIMULATION);
    console.log(sp ? `The simulation's start was saved at ${new Date(sp.at).toISOString()}: ${sp.tables} tables, ${sp.rows} rows` : "No start saved");
  }
} finally {
  await close();
}
