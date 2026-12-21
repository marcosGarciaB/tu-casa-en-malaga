// Freno de seguridad para los scripts que escriben datos de PRUEBA
// (db:seed y db:seed-demo). Se llama al principio de cada uno.
//
// Solo se ejecutan si en tu .env.local pone ALLOW_SEED=true. Esa variable es
// una autorización que das a propósito, en tu ordenador. Nunca la pongas en
// Vercel ni en ningún sitio que apunte a la base de datos de producción.

export function assertSeedAllowed() {
  if (process.env.ALLOW_SEED !== "true") {
    console.error(
      [
        "Parado: este script crea casas de prueba y solo se ejecuta si lo autorizas.",
        "Si estás seguro de que DATABASE_URL es la base de datos de DESARROLLO,",
        "añade esta línea a tu .env.local y vuelve a lanzarlo:",
        "",
        "  ALLOW_SEED=true",
      ].join("\n"),
    );
    process.exit(1);
  }

  if (process.env.NODE_ENV === "production" || process.env.VERCEL) {
    console.error("Parado: no se permite ejecutar datos de prueba en un entorno de producción.");
    process.exit(1);
  }

  // Se muestra a qué servidor va a escribir, sin la contraseña, para poder comprobarlo.
  let host = "desconocido";
  try {
    host = new URL(process.env.DATABASE_URL ?? "").hostname;
  } catch {
    // Si DATABASE_URL no se puede leer, el script fallará después por su cuenta.
  }
  console.log(`Escribiendo datos de prueba en: ${host}`);
}
