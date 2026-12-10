/** Local Postgres for development: a real server on :54329, data kept in .data/pg. Run: npm run db:dev */
import EmbeddedPostgres from "embedded-postgres";
import pg from "pg";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { migrate } from "./migrate-lib";

const dir = join(process.cwd(), ".data", "pg");
const port = 54329;
const server = new EmbeddedPostgres({ databaseDir: dir, user: "postgres", password: "pw", port, persistent: true, onLog: () => {}, onError: (e) => console.error(String(e)) });
if (!existsSync(join(dir, "PG_VERSION"))) await server.initialise();
await server.start();

const admin = new pg.Client({ connectionString: `postgres://postgres:pw@localhost:${port}/postgres` });
await admin.connect();
if (!(await admin.query("select 1 from pg_database where datname = 'formpilot'")).rowCount) await admin.query("create database formpilot");
await admin.end();

const url = `postgres://postgres:pw@localhost:${port}/formpilot`;
const applied = await migrate(url);
console.log(applied.length ? `applied: ${applied.join(", ")}` : "migrations up to date");
console.log(`\nPostgres ready. DATABASE_URL=${url}\nCtrl+C to stop.`);
const stop = async () => { await server.stop(); process.exit(0); };
process.on("SIGINT", stop); process.on("SIGTERM", stop);
