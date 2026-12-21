// Ejecuta un archivo .sql contra la base de datos de .env.local.
// Uso: node --env-file=.env.local --import tsx scripts/run-sql.ts drizzle/sql/storage.sql
import fs from "node:fs";
import postgres from "postgres";

const file = process.argv[2];
if (!file) throw new Error("Indica el archivo .sql");
const sql = postgres(process.env.DATABASE_URL!, { ssl: "require", prepare: false });
async function main() {
  try {
    await sql.unsafe(fs.readFileSync(file, "utf8"));
    console.log(`OK: ${file}`);
  } finally {
    await sql.end();
  }
}

main().catch((error) => {
  console.error(error.message ?? error);
  process.exit(1);
});
