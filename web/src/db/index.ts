import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error(
    "Falta DATABASE_URL. Copia .env.example como .env.local y rellénalo.",
  );
}

// En desarrollo, Next recarga los módulos a menudo: se reutiliza la conexión
// para no abrir una nueva cada vez.
const globalForDb = globalThis as unknown as {
  pgClient?: ReturnType<typeof postgres>;
};

const client =
  globalForDb.pgClient ??
  postgres(url, {
    ssl: "require",
    // Necesario si se usa el "transaction pooler" de Supabase.
    prepare: false,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.pgClient = client;
}

export const db = drizzle(client, { schema });
