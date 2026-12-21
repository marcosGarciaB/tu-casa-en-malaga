// Ejecuta un archivo .sql contra la base de datos de .env.local.
// Uso: node --env-file=.env.local --import tsx scripts/run-sql.ts drizzle/sql/storage.sql
//
// Si el archivo contiene {{ADMIN_EMAILS}}, se sustituye por la lista de emails
// de la variable ADMIN_EMAILS, ya escrita como valores de SQL ('a@x.com', 'b@y.com').
import fs from "node:fs";
import postgres from "postgres";

const file = process.argv[2];
if (!file) throw new Error("Indica el archivo .sql");

function adminEmailsSql() {
  const emails = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (emails.length === 0) {
    throw new Error("Este archivo necesita ADMIN_EMAILS en .env.local (emails separados por comas).");
  }
  // Las comillas simples se duplican para que el email no pueda romper el SQL.
  return emails.map((e) => `'${e.replace(/'/g, "''")}'`).join(", ");
}

const sql = postgres(process.env.DATABASE_URL!, { ssl: "require", prepare: false });
async function main() {
  try {
    let text = fs.readFileSync(file, "utf8");
    if (text.includes("{{ADMIN_EMAILS}}")) text = text.replaceAll("{{ADMIN_EMAILS}}", adminEmailsSql());
    await sql.unsafe(text);
    console.log(`OK: ${file}`);
  } finally {
    await sql.end();
  }
}

main().catch((error) => {
  console.error(error.message ?? error);
  process.exit(1);
});
