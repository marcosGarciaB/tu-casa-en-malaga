# Web inmobiliaria (código)

Código del proyecto. El modelo completo y las decisiones están en `../README.md`, y lo que hay que tener en cuenta antes de publicar, en `../README-consideraciones.md`.

## Estado: web en español e inglés. Siguiente: páginas legales (fase 5)

### Último retoque (22/11/2026)

- "Panel" pasa a llamarse **Inicio de sesión** de momento: botón de la cabecera y del menú móvil (en inglés, "Sign in"), título de la página de login y título de la pestaña. Se quitó la etiqueta "Panel" de la cabecera de gestión. En pantallas medianas el botón muestra solo el icono para que la cabecera quepa en una línea.

### Versión en inglés (22/11/2026)

- Librería next-intl. Español sin prefijo (`/propiedades`) e inglés con `/en` (`/en/propiedades`). Las direcciones de las páginas siguen en español también en inglés (`/en/propiedades/...`); traducirlas (`/en/properties`) queda como mejora.
- Las páginas públicas están en `src/app/[locale]/(publico)/`. El panel (`src/app/admin`) sigue solo en español, con su propio layout raíz.
- Textos de la interfaz en `src/messages/es.json` y `src/messages/en.json`. Para cambiar un texto, se cambia ahí.
- Selector **ES / EN** en la cabecera. Recuerda la elección (cookie `NEXT_LOCALE`); la primera vez se elige según el idioma del navegador. Por eso, quien eligió inglés y abre un enlace sin `/en` lo ve en inglés.
- Casas: campos nuevos `title_en` y `description_en` (sección "En inglés (opcional)" del formulario del panel). Si faltan, la web en inglés muestra el texto en español con un aviso. Tipos y características habituales se traducen solos con la lista de `src/lib/terms.ts`.
- Las 8 casas de demostración tienen ya título y descripción en inglés.
- Precios con el formato de cada idioma (285.000 € / €285,000), fechas y errores de formularios (también los del servidor) traducidos.
- Enlaces hreflang entre las dos versiones de cada página (`src/lib/seo.ts`).
- Página 404 traducida.
- **Modo oscuro quitado** a petición del usuario (22/11/2026): daba un aviso de React ("Encountered a script tag…") y se deja para más adelante. Los colores oscuros siguen preparados en `.dark` de `src/app/globals.css`; para volver a ponerlo hace falta un botón y un script que añada la clase `dark` antes de pintar la página.
- Comprobado: portada, listado, alquiler, ficha, opiniones y 404 en los dos idiomas; selector de idioma; búsqueda "pool" en inglés; errores del formulario de reseñas en inglés; panel sigue en español; `tsc` y `next build` correctos.

## Estado anterior: fase 4b (reseñas) y extras hechos

### Cambios del 22/11/2026 (noche)

- **Logo TCM Real Estate** recreado en SVG a partir de una foto: `public/logo/tcm-logo.svg` (completo) y `public/logo/tcm-mark.svg` (solo la casa). La casa dorada sale en la cabecera junto a "Tu Casa en Málaga / TCM Real Estate" y como icono de la pestaña (`src/app/icon.svg`).
- **Asesora:** Almudena Blanco Baranguaran (`src/lib/site.ts`).
- **Inicio de sesión** (antes "Acceder / Panel"; nombre provisional, se mejorará) en la cabecera (y en el menú del móvil): sin sesión lleva al login; con sesión, al panel. No es obligatorio para los visitantes. Se quitó el enlace "Acceso privado" del pie.
- **Búsqueda por texto** en el buscador de la portada y del listado (`?q=`): busca cada palabra en título, zona, tipo, dirección, descripción y características, sin distinguir mayúsculas ni tildes (extensión `unaccent` y función `public.f_unaccent`, creadas con `npm run db:search`).
- **Preguntar por email:** formulario "Pregunta por esta casa" en cada ficha (nombre, email, teléfono opcional, mensaje y casilla de consentimiento) y botón de email en la tarjeta de contacto y en la barra del móvil. Se guarda en `inquiries` (el teléfono ahora es opcional). Panel → **Mensajes**: sin leer / todos, responder por email (abre el correo con el asunto puesto), llamar, WhatsApp y marcar como leído.
- **Datos del cliente en casas reservadas:** tabla `reservations` (una por casa: nombre, teléfono, email, señal, fecha y notas). Aparece en la edición de la casa cuando está reservada, con botón para borrar los datos cuando ya no hagan falta. En la lista de casas se ve "Reservada por …".
- **Reseñas (fase 4b):** página pública `/opiniones` con media de estrellas, reseñas aprobadas y formulario (estrellas, nombre, email opcional que no se publica, opinión y consentimiento) con texto que explica cómo se revisan. En la portada, "Lo que dicen nuestros clientes" (3 últimas aprobadas o una invitación a dejar la primera). Panel → **Reseñas**: pendientes, publicadas y rechazadas; publicar, rechazar o devolver a pendientes. No se cargan reseñas de prueba.
- Formularios públicos con campo trampa contra robots y validación con los mismos esquemas en navegador y servidor (`src/lib/public-forms.ts`).
- Panel con pestañas **Casas · Mensajes · Reseñas** y contadores de mensajes sin leer y reseñas pendientes.
- **Modo oscuro** (azul marino, no negro) con botón sol/luna en la cabecera y en el panel; por defecto sigue el ajuste del dispositivo. En modo claro el fondo es ahora azul grisáceo suave en vez de casi blanco.
- **Seguridad corregida:** `drizzle-kit push` había desactivado RLS en las tablas antiguas al cambiarlas. Ahora todas las tablas llevan `.enableRLS()` en `src/db/schema.ts` y las 5 tienen RLS activado.
- Comprobado: los formularios de reseña y de pregunta guardan bien (se probaron y se borraron las pruebas), los errores salen en español, la búsqueda funciona ("piscina", "MALAGUETA"), modo oscuro y claro, `tsc` y `next build` correctos. **Sin probar** (necesita sesión): Mensajes, Reseñas y Datos de la reserva en el panel.
- Pendiente: aviso por email al administrador cuando llega un mensaje o una reseña (hace falta un servicio de envío, por ejemplo Resend, y el dominio).

### Siguiente: versión en inglés (plan)

- Rutas `/en/...` con la misma web, y selector ES / EN en la cabecera. Español sigue siendo el idioma por defecto.
- Textos de la interfaz en dos diccionarios (es, en), con una librería de idiomas para Next.js (next-intl).
- Casas: campos nuevos `title_en` y `description_en` en el panel (opcionales); si faltan, se muestra el texto en español con un aviso. Tipos y características habituales se traducen con una lista fija.
- Las reseñas se muestran tal y como se escribieron.

## Estado anterior: fases 3 y 4 hechas y probadas por el usuario (22/11/2026)

### Cambios del 22/11/2026 (tarde)

**Quitar casas = archivar (borrado lógico).** Nueva columna `is_active` en `properties` (por defecto `true`). "Quitar" en el panel la pone a `false`: la casa desaparece de la web y de la lista, pero sigue en la base de datos con sus fotos. Pestaña **Archivadas** en el panel con botón **Restaurar** (vuelve como borrador). Ya no hay borrado definitivo desde el panel.

**Latitud y longitud** solo admiten números (se filtran letras al escribir) y el error sale en español. Todos los mensajes de validación por defecto están en español (`z.config(z.locales.es())`).

**Fotos (fase 4):**

- Carpeta pública `propiedades` en Supabase Storage, con permisos para subir y borrar solo con sesión iniciada. Se crea con `npm run db:storage` (SQL en `drizzle/sql/storage.sql`; ya ejecutado en desarrollo).
- En la edición de cada casa, sección **Fotos**: elegir varias o arrastrarlas, máximo 30 por casa. El navegador las reduce antes de subirlas (2000 px, WebP 0,82; de 4-8 MB a unos 300-600 KB) y les quita los datos EXIF, incluida la ubicación GPS. Se suben de 3 en 3 directamente a Storage y se ve el progreso con el peso antes y después.
- Cada foto: mover a izquierda o derecha, marcar como portada (estrella) y quitar (borra también el archivo). Si se quita la portada, pasa a serlo la primera.
- Al crear una casa se abre su edición para añadir las fotos.
- En la ficha pública: rejilla que se adapta a 1, 2, 3, 4 o 5+ fotos, botón "Ver las N fotos" y visor a pantalla completa (deslizar con el dedo, flechas o teclado, Esc para cerrar). Solo se descargan las fotos que se van viendo.
- Corregido un fallo: la foto de portada no salía en las tarjetas porque la subconsulta comparaba columnas sin el nombre de la tabla.

**Casas de demostración.** Las 23 fotos de Pexels que descargó el usuario están renombradas en `../fotos-prueba/` como `casaN-M.jpg` (casa N, foto M; la 1 es la portada), con los nombres originales en `../fotos-prueba/CREDITOS.md`. `npm run db:seed-demo`:

1. Reduce las fotos a WebP de 1600 px en `public/demo/` (de 48,6 MB a 4,5 MB).
2. Archiva las 10 casas de prueba de la fase 1.
3. Crea o actualiza 8 casas realistas en barrios de Málaga (Cerrado de Calderón, El Palo, Centro Histórico, Soho, La Malagueta, El Limonar, Ensanche Centro, Lagunillas): 5 en venta y 3 en alquiler, con descripción, características, coordenadas y etiqueta energética. Los datos son inventados.

Se puede repetir sin duplicar nada. Las fotos de demostración se sirven desde `public/demo`, no desde Storage; quitarlas en el panel solo borra la referencia.

### Estado anterior: fase 3 escrita

### Cambios de diseño (22/11/2026, después de la fase 2)

- Nombre: **Tu Casa en Málaga**. Paleta azul (variables en `src/app/globals.css`).
- Foto de la agente en `public/equipo/agente.webp`: sale en el bloque "¿Quieres vender tu casa?" de la portada y en la tarjeta de contacto de cada ficha. Su nombre está pendiente (`src/lib/site.ts`, campo `agent.name`).
- Los desplegables del buscador son ahora campos que se abren hacia abajo con las opciones en píldoras y empujan el resto del formulario (`src/components/propiedades/expand-select.tsx`). En la portada de ordenador, las opciones se abren en una franja bajo la fila de campos.

### Fase 3: panel de administración

| Ruta | Qué hay |
| --- | --- |
| `/admin/login` | Login con email y contraseña (Supabase Auth) |
| `/admin/propiedades` | Todas las casas, con pestañas por estado, buscador y menú por casa: editar, ver en la web, cambiar estado y borrar |
| `/admin/propiedades/nueva` | Formulario de alta |
| `/admin/propiedades/[id]` | El mismo formulario para editar, y botón de borrar |

- Formulario con react-hook-form y el mismo esquema zod que usa el servidor (`src/lib/property-schema.ts`). Campos: título, dirección web, operación, tipo, precio, superficie, dormitorios, baños, zona, dirección, coordenadas, descripción, características, estado, etiqueta energética y destacada. Sugiere zonas, tipos y características ya usados.
- No deja publicar sin etiqueta energética (en el formulario, en la acción de servidor y en la base de datos).
- Borrar pide confirmación y explica que, para quitarla sin perderla, basta con cambiar el estado.
- Seguridad en tres capas: `src/proxy.ts` manda al login a quien no tiene sesión; cada página y cada acción vuelven a comprobarlo con `requireAdmin()` (`src/lib/auth.ts`); y además el email tiene que estar en `ADMIN_EMAILS`.
- Acceso desde la web: enlace discreto "Acceso privado" abajo a la derecha del pie, que lleva a `/admin`. También se puede escribir `/admin` directamente.
- La sección "Fotos" del formulario está preparada pero vacía hasta la fase 4. "Mensajes" llega en la fase 5 y las reseñas en la 4b.
- Comprobado: tipos y validación correctos y `/admin` redirige al login sin sesión. **Sin probar todavía**: entrar, crear, editar y borrar, porque falta configurar el login (pasos de abajo).

### Activar el login del panel (lo hace el usuario en Supabase)

1. Supabase → Project Settings → **API Keys** → copiar la clave **Publishable** (empieza por `sb_publishable_`; si solo hay "anon", vale también) y pegarla en `.env.local`, en `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
2. En `.env.local`, poner en `ADMIN_EMAILS` el email con el que se entrará al panel.
3. Supabase → Authentication → **Users** → Add user → Create new user: ese email y una contraseña fuerte, con "Auto Confirm User" marcado.
4. Supabase → Authentication → **Sign In / Providers**: desactivar "Allow new users to sign up", para que nadie más pueda crearse cuenta.
5. Parar `npm run dev` (Ctrl + C) y arrancarlo otra vez para que lea las variables nuevas.
6. Entrar en http://localhost:3000/admin.

## Estado anterior: fase 2 hecha (falta probarla en un teléfono real)

Fase 1: proyecto Next.js, tablas con Drizzle (incluye `energy_rating` obligatorio para publicar) y diez casas de prueba.

Fase 2 (22/11/2026): web pública con el diseño definitivo y versión móvil.

| Ruta | Qué hay |
| --- | --- |
| `/` | Portada con titular, buscador (comprar o alquilar, zona, tipo, precio máximo y dormitorios), casas destacadas (o las últimas si no hay destacadas), tres ventajas y bloque "¿Quieres vender tu casa?" que abre WhatsApp |
| `/propiedades` | Listado con filtros en la URL, orden por fecha o precio y paginación de 12 en 12. En ordenador los filtros van en una columna; en móvil, en un panel que se abre con "Filtrar" |
| `/alquiler` | El mismo listado, siempre con alquileres |
| `/propiedades/[slug]` | Ficha: galería, precio, datos, descripción, características, etiqueta energética, contacto (columna lateral en ordenador, barra fija "Llamar / WhatsApp" en móvil) y casas parecidas. Las casas que no están publicadas dan una página "ya no está disponible" (404) |

Decisiones de esta fase:

- Componentes de shadcn/ui (estilo `base-nova`, sobre Base UI), iconos de `lucide-react` y tipografías Fraunces (títulos) y Geist (textos).
- Colores en `src/app/globals.css`: fondo piedra cálido, acento verde azulado. El estilo acordado está en `../README.md`, "Requisitos confirmados por el usuario".
- Nombre, teléfono, WhatsApp y email del negocio son **provisionales** y están solo en `src/lib/site.ts`.
- Mientras no hay fotos (fase 4), las tarjetas y la ficha muestran un fondo degradado con un icono de casa. `next.config.ts` ya admite fotos de Supabase Storage.
- Los filtros de la fase 4 se adelantaron en su versión básica porque el buscador de la portada los necesitaba; en la fase 4 quedan los filtros dependientes (por ejemplo, zonas según operación) y la galería a pantalla completa.
- Las páginas públicas leen la base de datos en cada visita (`force-dynamic`), para que los cambios del panel se vean al momento.
- Menú y pie solo enlazan a páginas que existen. Vender, Contacto, Servicios, Blog y Legal se añaden en la fase 5.
- No hay mapa todavía (fase 5).

Todavía no hay: panel, login ni fotos (fases 3 y 4); contacto, legal, mapa y SEO (fase 5).

Comprobado el 22/11/2026 en Claude Code: `npm install` sin errores de versiones (Next 16.4, React 19.3, Drizzle ORM 0.45, Drizzle Kit 0.31, Tailwind 4.3), `tsc` sin errores y `next build` correcto. `npm audit` avisa de 4 fallos moderados de esbuild que vienen de drizzle-kit, que solo se usa en desarrollo; se dejan así porque el arreglo que propone baja drizzle-kit a una versión antigua. Supabase de desarrollo conectado el mismo día (conexión directa por IPv6, región UE, RLS activado automáticamente en las tablas nuevas y sin acceso automático por la Data API). Tablas creadas con `db:push` y las 10 casas de prueba cargadas.

### Problemas encontrados al conectar

- En `DATABASE_URL` la contraseña va sin corchetes: `postgres:MICONTRASEÑA@...`, no `postgres:[MICONTRASEÑA]@...`.
- Si la contraseña falla varias veces, Supabase bloquea la IP. Se desbloquea en Project Settings → Database → Network Bans.
- `drizzle-kit push` no muestra el error cuando falla la conexión: se queda en "Pulling schema" y termina sin mensaje. Si pasa, revisar la cadena de conexión.
- La conexión directa (`db.xxx.supabase.co`) solo funciona con IPv6. Si la red no lo tiene, usar la cadena del "Session pooler".

## Requisitos

- Node.js 20.9 o superior
- Un proyecto de Supabase de **desarrollo** (no el de producción)

## Cómo arrancarlo

1. Instalar dependencias: `npm install`
2. Copiar `.env.example` como `.env.local` y poner en `DATABASE_URL` la cadena de conexión del proyecto de Supabase de desarrollo. Si da error de conexión, probar con la cadena del "Session pooler".
3. Crear las tablas: `npm run db:push`
4. Cargar las casas de prueba: `npm run db:seed`
5. Arrancar: `npm run dev` y abrir http://localhost:3000

Debe verse una lista de 8 casas. Hay 10 de prueba, pero una está en borrador y otra reservada, y esas no se muestran: sirven para comprobar que el filtro de publicadas funciona.

## Comprobaciones de la fase 3

- [ ] Entrar en `/admin` con el usuario administrador
- [ ] Un email que no esté en `ADMIN_EMAILS` no puede entrar
- [ ] Crear una casa publicada y verla en la web pública
- [ ] Editarla (precio, descripción, etiqueta) y ver el cambio en la web
- [ ] Pasarla a borrador desde el menú y comprobar que desaparece de la web
- [ ] Quitarla (archivar) y restaurarla desde "Archivadas"
- [ ] Todo lo anterior desde el móvil

## Comprobaciones de la fase 4

- [x] Las 8 casas de demostración salen con sus fotos en la portada, el listado y la ficha
- [x] La rejilla de la ficha no deja huecos con 3 fotos y el visor a pantalla completa se abre y pasa de foto con las flechas
- [x] `tsc` y `next build` correctos
- [x] Subir varias fotos desde el panel en el ordenador (comprobar que pesan unos cientos de KB)
- [x] Subir fotos desde el móvil, cambiar la portada, reordenar y quitar una
- [x] Las fotos subidas salen en la web pública

## Comprobaciones de la fase 4b y extras

- [ ] Entrar desde "Acceder" de la cabecera y ver que cambia a "Panel"
- [ ] Dejar una pregunta en una ficha y verla en Panel → Mensajes; responder por email
- [ ] Dejar una reseña en /opiniones, publicarla en Panel → Reseñas y verla en la portada
- [ ] Reservar una casa, rellenar los datos del cliente y ver "Reservada por …" en la lista
- [ ] Modo oscuro en el móvil

## Comprobaciones de la fase 1

- [x] `npm run dev` arranca sin errores
- [x] La página muestra 8 casas, y ninguna es la de borrador ni la reservada
- [x] En el móvil (o en el simulador de Chrome) las tarjetas pasan a una sola columna
- [ ] `.env.local` no aparece en `git status` (aún no hay repositorio git; `.gitignore` ya lo excluye)
- [ ] Prueba en un teléfono real

## Comprobaciones de la fase 2

- [x] La portada, el listado, el alquiler y la ficha cargan sin errores (`tsc` y `next build` correctos)
- [x] El buscador filtra bien: venta con 2 dormitorios o más da 4 casas, ordenadas por precio
- [x] Las casas reservadas o en borrador dan 404 en su ficha
- [x] En 375 px de ancho no hay scroll horizontal, el menú y "Filtrar" abren su panel y la ficha tiene la barra fija de contacto
- [x] Botones y enlaces de al menos 44 px de alto (la tarjeta entera es el enlace)
- [ ] Navegar de la portada a una ficha desde un teléfono real
- [ ] Lighthouse en modo móvil

## Reglas del proyecto

- `.env.local` nunca se sube a GitHub.
- Los datos de prueba solo van al proyecto de Supabase de desarrollo.
- Las versiones de `package.json` se eligieron sin poder instalar nada: si `npm install` da errores de versiones, avisar para ajustarlas.

## Páginas legales 

- `/legal/aviso-legal`, `/legal/privacidad` y `/legal/cookies` (y `/en/...`). Los textos están en `src/content/legal.ts`: es un BORRADOR, hay que revisarlo con un gestor.
- Los datos del titular (nombre, NIF, domicilio, registro) están en `src/lib/site.ts`, dentro de `legal`, como marcadores entre corchetes. Hay que sustituirlos antes de publicar.
- Las casillas de consentimiento de los formularios enlazan a la política de privacidad, y el pie de página enlaza a las tres páginas.

## Sitemap y robots 

- `/sitemap.xml` se genera solo desde la base de datos: portada, listados, opiniones y cada casa publicada (con su versión en español e inglés). Las casas en borrador o archivadas no salen. También incluye las tres páginas legales.
- `/robots.txt` permite todo menos `/admin` e indica dónde está el sitemap. En las versiones de prueba de Vercel (previews) bloquea todo para que no salgan en Google.
- Cuando haya dominio, definir `NEXT_PUBLIC_SITE_URL` (ver `.env.example`) en Vercel.

## Páginas de error

- `src/app/[locale]/error.tsx`: error en la web pública (en el idioma de la página), con "Reintentar" e "Ir al inicio". No enseña el detalle técnico, solo una referencia.
- `src/app/admin/(panel)/error.tsx`: lo mismo dentro del panel, en español.
- `src/app/global-error.tsx`: último recurso si falla el diseño base; va en español e inglés con estilos mínimos.
