/** Apply migrations to any Postgres (a Neon branch included). Run: DATABASE_URL=... npm run db:migrate */
import { migrate } from "./migrate-lib";
const url = process.env.DATABASE_URL;
if (!url) { console.error("Set DATABASE_URL"); process.exit(1); }
const applied = await migrate(url);
console.log(applied.length ? `applied: ${applied.join(", ")}` : "migrations up to date");
