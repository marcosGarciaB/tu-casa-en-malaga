# Web inmobiliaria moderna

Modelo a seguir para una web inmobiliaria con listado público, fichas de casas y un panel de administración para añadir, editar y eliminar propiedades. Debe funcionar bien en móvil.

Este archivo es la base del proyecto: al empezar una conversación nueva, léelo primero para recuperar las decisiones ya tomadas.

Versión con diagrama y comentarios: https://claude.ai/artifact/G5JGVF5YMg8RBikMHmUfV8

## Estado

- Decisiones de stack y diseño: cerradas (abajo).
- Código: fases 1 a 4 hechas en `web/` (web pública, panel con login, archivado de casas y subida de fotos comprimidas). Subida de fotos probada por el usuario. Hechos también: reseñas (4b), mensajes, datos de reservas, búsqueda por texto, logo y acceso desde la cabecera (el modo oscuro se quitó; queda para más adelante) (detalles en `web/README.md`). Versión en inglés hecha (`/en`). Siguiente: fase 5, empezando por las páginas legales (ver "Requisitos legales pendientes").
- Fotos de demostración renombradas en `fotos-prueba/` (`casaN-M.jpg`).
- Pendiente de decidir: ver "Decisiones pendientes" al final.

## Documentos de lo que falta (22/11/2026)

- [Lo que necesitamos de la inmobiliaria](https://claude.ai/artifact/27L7vgoXaxykmirRKFeqq5): datos legales, contacto, dominio, casas reales, textos, revisión con el gestor y pagos. Para pasárselo a la inmobiliaria.
- [Lo que falta por hacer en la web](https://claude.ai/artifact/CsBtyXs6dhUkhfrjLkEBqF): Git, pruebas, partes que faltan, publicación, seguridad y mejoras.

Son documentos de Claude (se pueden editar, comentar y compartir); este README sigue siendo la referencia del proyecto.

Copias en Word para editar en el ordenador, en `documentos/`: `Lo que necesitamos de la inmobiliaria.docx` y `Lo que falta por hacer en la web.docx`. Si se editan en Word, la versión en Word pasa a ser la buena (los documentos de Claude no se actualizan solos).

## Cómo trabajamos

- Carpeta raíz de trabajo: `D:\Claude`, con una carpeta por conversación y las normas en su `README.md`. Esta es `D:\Claude\web-inmobiliaria`. La carpeta antigua `D:\TUTO\Claude` ya no se usa.
- Al retomar el proyecto en una conversación nueva, leer este archivo y `README-consideraciones.md` (lo que hay que tener en cuenta antes de publicar).
- Dónde se ejecutan las órdenes depende de la herramienta: en el chat de Claude no se pueden instalar paquetes, así que Claude escribe los archivos y el usuario ejecuta `npm install`, las migraciones, etc. en su ordenador. En Claude Code, abierto en esta carpeta, Claude puede ejecutarlas él.
- Perfil del usuario: desarrollador con experiencia en React Native, TypeScript y Java; en el trabajo usa SQL y C# con Blazor (Blazor no lo domina). Por eso el stack es TypeScript y React.

## Stack acordado

| Pieza | Elección | Para qué |
| --- | --- | --- |
| Framework | Next.js (React + TypeScript, App Router) | Web pública, panel y acciones de servidor en un solo proyecto |
| Hosting | Vercel | Publicar la web; cada cambio en GitHub se despliega solo |
| Base de datos | PostgreSQL en Supabase | Casas, fotos y mensajes |
| Login y fotos | Supabase Auth y Supabase Storage | Acceso al panel y almacenamiento de imágenes |
| Acceso a datos | Drizzle ORM | Tablas en TypeScript, consultas tipadas y migraciones |
| Estilos y componentes | Tailwind 4 + shadcn/ui | Diseño moderno y accesible |
| Formularios | react-hook-form + zod | Validación en cliente y servidor con los mismos esquemas |
| Mapa | Leaflet | Ubicación de cada casa |

Neon es la alternativa a Supabase si se prefiere montar el login y las fotos por separado (Better Auth y Vercel Blob o Cloudinary). Se eligió Supabase por tener menos servicios que configurar.

## Requisitos confirmados por el usuario (22/11/2026)

**Panel de administración.** El administrador tiene que poder, sin tocar código:

- Añadir casas nuevas.
- Editar cualquier dato de una casa: título, descripción, precio, operación (venta o alquiler), tipo, dormitorios, baños, superficie, zona, dirección, características, etiqueta energética y si sale destacada en la portada.
- Quitar casas: borrarlas, o retirarlas de la web pasándolas a `draft`, `reserved` o `sold`.
- Subir varias fotos por casa, elegir la de portada, ordenarlas y borrarlas.

Se reparte entre la fase 3 (alta, edición y borrado) y la fase 4 (fotos).

**Estilo visual.** Bonito y moderno para llamar la atención del cliente, pero sin saturar la vista: agradable y tranquilo.

- Mucho espacio en blanco y fondos claros con un toque azulado, no blanco puro.
- Paleta azul (cambio del 22/11/2026, antes era verde azulado): un azul profundo como único acento para botones y enlaces; el resto, en grises azulados.
- Las fotos de las casas son las protagonistas: grandes, con esquinas redondeadas y sin marcos recargados.
- Títulos con una tipografía con serifa elegante y textos con una sans legible.
- Sombras suaves y animaciones discretas (al pasar el ratón, la foto se acerca un poco). Nada de carruseles automáticos ni ventanas emergentes.
- La etiqueta energética se muestra con sus colores oficiales (verde a rojo), en pequeño.
- Desplegables de formulario modernos: al pulsar un campo, sus opciones se abren hacia abajo como botones redondeados y empujan el resto del formulario (no flotan encima).

**Nombre y persona.** La inmobiliaria se llama **Tu Casa en Málaga**. La agente que vende aparece con su foto (`web/public/equipo/agente.webp`) en la portada y en la ficha de cada casa. Falta su nombre.

**Fotos.** Cada casa puede tener al menos 20 fotos. Plan para que no pese (fase 4):

- Al subirlas desde el panel, el navegador las reduce antes de enviarlas (lado largo de unos 2000 px, en WebP o JPEG de calidad media): de 4-8 MB de un móvil a unos 300-500 KB. Así se suben rápido con datos móviles y ocupan poco.
- En la web solo se descarga la primera foto al abrir la ficha; el resto, cuando se va a ver. Next.js sirve a cada pantalla el tamaño que necesita.
- Espacio: 20 fotos de unos 400 KB son unos 8 MB por casa. El plan gratuito de Supabase Storage (1 GB) da para unas 120 casas; el Pro, para muchas más. Confirmar límites y precios al contratar.
- La optimización de imágenes de Vercel tiene un cupo según el plan: revisarlo antes de publicar (ver `README-consideraciones.md`).
- Límite en el panel: 30 fotos por casa y 15 MB por archivo antes de reducirlo.

**Reseñas de clientes** (pedido el 22/11/2026). Una página donde los clientes dejan su opinión (nombre, puntuación de 1 a 5 y texto) y una sección en la web que muestra las aprobadas.

- Las reseñas no se publican solas: llegan al panel y el administrador las aprueba o rechaza. Evita spam y opiniones falsas.
- Nunca se inventan reseñas ni se cargan reseñas de prueba en producción.
- Junto a las reseñas se explica cómo se comprueban (lo pide la normativa de consumo sobre opiniones de clientes; confirmarlo con el gestor).
- Tabla nueva `reviews` (abajo). Se hace después del panel de casas, porque necesita el panel para aprobarlas.

## Referencia y qué mejoramos

Web de referencia: https://viviendaenmalaga.com (datos tomados el 22 de noviembre de 2026; no se pudo ver el contenido de sus fichas individuales).

| Elemento | Cómo está en la referencia | Qué haremos |
| --- | --- | --- |
| Portada | Vídeo de fondo, titular, dos botones y buscador por operación, precio y dormitorios | Mantener el esquema y añadir zona y tipo de vivienda al buscador |
| Listados | Tarjetas con título, zona, dormitorios, baños, superficie y precio, solo para unas pocas casas destacadas | Página de listado con filtros, orden y paginación; cada búsqueda tiene su URL |
| Ficha | Enlace "View details" en cada tarjeta | Galería, descripción, características, mapa y contacto propios de cada casa |
| Mapa | Sin mapa interactivo; solo un enlace de Google Maps a la oficina | Mapa en la ficha y en el listado |
| Contacto | Formulario con siete motivos, nombre, teléfono y email; botón de WhatsApp con mensaje predefinido | Mantener ambos y guardar cada mensaje en la base de datos |
| Valoración | Bloque "¿Cuánto vale tu propiedad?" | Formulario de valoración que llega al panel para responder a mano |
| Idiomas | Selector EN, con menú en inglés y descripciones en español mezclados | Cada página en un solo idioma; español por defecto |
| Legal | Términos, privacidad, cookies, aviso legal y banner de consentimiento | Mantener las cuatro páginas y el banner |
| Administración | Enlace "Admin" en el pie | Panel propio con login para añadir, editar y borrar casas |
| Móvil | Diseño adaptado | Diseñar primero para móvil |

## Arquitectura

El navegador solo habla con Next.js, que corre en Vercel; Next.js lee y guarda los datos en Supabase.

```text
 Visitante (móvil u ordenador)              Administrador (con login, también en móvil)
        |                                              |
        v                                              v
+---------------------------- Next.js en Vercel -----------------------------+
|  Páginas públicas        Acciones de servidor <------ Panel /admin          |
|  portada, listado        validan con zod y guardan    alta, edición y       |
|  y fichas                                             borrado               |
+--------|----------------------|--------|--------------------------|--------+
         | lee casas            |        | sube fotos               | login
         |        escribe casas |        |                          |
         v                      v        v                          v
+------------------------------ Supabase ----------------------------------+
|  PostgreSQL <-----------------+     Storage                  Auth          |
|  consultada con Drizzle             fotos de las casas        login del     |
|                                                               administrador |
+---------------------------------------------------------------------------+
```

Las casas se leen desde las páginas públicas; las altas, ediciones y fotos pasan siempre por acciones de servidor, y el login protege el panel.

## Frontend

App Next.js con React y TypeScript: diez rutas públicas y cinco de administración, con componentes de shadcn/ui y estilos de Tailwind 4.

### Rutas

| Ruta | Qué muestra | Acceso |
| --- | --- | --- |
| `/` | Portada con buscador y casas destacadas | Público |
| `/propiedades` | Listado con filtros, orden y paginación | Público |
| `/propiedades/[slug]` | Ficha con galería, características, mapa y contacto | Público |
| `/alquiler` | Listado filtrado de alquileres | Público |
| `/vender` | Formulario de valoración de una vivienda | Público |
| `/servicios`, `/sobre-nosotros` | Páginas informativas | Público |
| `/contacto` | Formulario, teléfono, WhatsApp y dirección | Público |
| `/blog` | Artículos para posicionar en Google | Público |
| `/legal/*` | Términos, privacidad, cookies y aviso legal | Público |
| `/admin/login` | Acceso al panel | Público |
| `/admin/propiedades` | Tabla con todas las casas, sus estados y acciones | Con login |
| `/admin/propiedades/nueva` | Formulario de alta con subida de fotos | Con login |
| `/admin/propiedades/[id]` | Edición y borrado de una casa | Con login |
| `/admin/mensajes` | Contactos y valoraciones recibidos | Con login |

### Componentes principales

- `PropertyCard`: tarjeta del listado con foto, precio, zona, dormitorios, baños y m².
- `PropertyFilters`: operación, precio, dormitorios, zona y tipo. Guarda los valores en la URL para poder compartir la búsqueda.
- `PropertyGallery`: carrusel de fotos con pantalla completa y gesto de deslizar en móvil.
- `PropertyMap`: mapa con la ubicación, con Leaflet.
- `ContactForm` y `WhatsAppButton`: contacto desde cualquier página.
- `Header` y `Footer`: menú que se pliega en móvil y enlaces legales.
- `CookieBanner`: consentimiento con aceptar, rechazar y configurar.

### Reglas de diseño

- Mobile first: cada componente se escribe primero para pantalla estrecha y se amplía con los puntos de corte de Tailwind.
- Fotos con el componente de imágenes de Next.js, para que el móvil descargue tamaños ajustados.
- Formularios con react-hook-form y zod, con los mismos esquemas de validación en el cliente y en el servidor.
- Textos en español, sin mezclar idiomas dentro de una página.

## Backend

Vive dentro del mismo proyecto Next.js, sin servidor aparte: Drizzle consulta PostgreSQL en Supabase y las acciones de servidor se encargan de escribir.

| Responsabilidad | Cómo se resuelve |
| --- | --- |
| Leer casas en la web pública | Los componentes de servidor consultan con Drizzle y devuelven HTML ya renderizado |
| Añadir, editar y borrar casas | Acciones de servidor que validan los datos con zod y escriben con Drizzle |
| Login del administrador | Supabase Auth con email y contraseña; un middleware bloquea todo `/admin` sin sesión |
| Fotos | Subida a Supabase Storage; en la base de datos se guardan la URL, el orden y la foto de portada |
| Formularios de contacto y valoración | Una acción de servidor guarda el mensaje en la tabla `inquiries` |
| Cambios en las tablas | Migraciones con Drizzle Kit, guardadas en el repositorio |
| Claves y contraseñas | Variables de entorno en Vercel y en Supabase; nunca en el código |

### Reglas del backend

- Solo el administrador escribe en la base de datos; el público solo lee casas con estado `published`.
- Toda entrada se valida en el servidor, aunque ya se haya validado en el navegador.
- "Borrar" una casa en el panel no la borra: la archiva (`is_active = false`, borrado lógico) y se puede restaurar. Para quitarla de la web sin archivarla se cambia su estado a `sold`, `reserved` o `draft`.
- Los formularios incluyen una comprobación contra spam antes de guardar el mensaje.

## Modelo de datos

Cuatro tablas: `properties` guarda las casas, `property_images` sus fotos, `inquiries` los mensajes recibidos y `reviews` las reseñas de clientes (fase 4b). Los nombres de campos van en inglés, como es habitual en el código.

### properties

| Campo | Tipo | Notas |
| --- | --- | --- |
| id | uuid | Clave primaria |
| slug | texto único | Parte de la URL de la ficha |
| title, description | texto | Título y descripción |
| operation | `sale` o `rent` | Venta o alquiler |
| energy_rating | `A` a `G` | Etiqueta de eficiencia energética; obligatoria para publicar (ver `README-consideraciones.md`) |
| type | texto | Piso, casa, ático, local, etc. |
| status | `draft`, `published`, `reserved`, `sold` | Solo `published` se ve en la web |
| price | entero | En euros; en alquiler, al mes |
| bedrooms, bathrooms | entero | Dormitorios y baños |
| area_m2 | entero | Superficie |
| zone, address | texto | Zona y dirección |
| lat, lng | número | Coordenadas para el mapa |
| features | lista de texto | Garaje, terraza, mascotas, etc. |
| featured | booleano | Sale en la portada |
| is_active | booleano | `false` = archivada (borrado lógico): no sale en la web ni en la lista del panel |
| created_at, updated_at | fecha y hora | Control de cambios |

### property_images

| Campo | Tipo | Notas |
| --- | --- | --- |
| id | uuid | Clave primaria |
| property_id | uuid | Apunta a `properties.id`; si se borra la casa, se borran sus fotos |
| url | texto | Dirección de la foto en Supabase Storage |
| position | entero | Orden en la galería |
| is_cover | booleano | Foto de portada de la casa |

### inquiries

| Campo | Tipo | Notas |
| --- | --- | --- |
| id | uuid | Clave primaria |
| reason | texto | Comprar, alquilar, vender, valorar, colaborar, etc. |
| name, phone, email | texto | Datos de contacto |
| message | texto | Opcional |
| wants_call | booleano | Ha pedido que le llamen |
| property_id | uuid, opcional | Casa por la que pregunta, si viene de una ficha |
| is_read | booleano | Para que el panel marque los pendientes |
| created_at | fecha y hora | Cuándo llegó |

### reviews (fase 4b)

| Campo | Tipo | Notas |
| --- | --- | --- |
| id | uuid | Clave primaria |
| name | texto | Nombre que se muestra |
| rating | entero 1 a 5 | Puntuación |
| text | texto | Opinión |
| property_id | uuid, opcional | Casa relacionada, si la hay |
| status | `pending`, `approved`, `rejected` | Solo `approved` se ve en la web |
| created_at | fecha y hora | Cuándo llegó |

## Móvil

La web se diseña primero para pantallas de teléfono y se amplía después a tablet y ordenador, porque la mayoría de búsquedas de vivienda empiezan en el móvil.

| Zona | En móvil | En ordenador |
| --- | --- | --- |
| Menú | Botón de hamburguesa con panel lateral | Barra horizontal |
| Buscador | Filtros en un panel que se abre con un botón "Filtrar" | Filtros en una fila sobre el listado |
| Listado | Una columna de tarjetas | Rejilla de dos o tres columnas |
| Ficha | Galería que se desliza con el dedo y botones fijos "Llamar" y "WhatsApp" abajo | Galería en rejilla y formulario en columna lateral |
| Formularios | Un campo por fila, con el teclado adecuado (teléfono, email) | Dos columnas |
| Mapa | Ancho completo, se activa con un toque para no bloquear el scroll | Junto a la descripción |
| Panel de administración | Las tablas pasan a tarjetas | Tabla completa |

Cómo se comprueba:

- Botones y enlaces táctiles de al menos 44 píxeles de alto.
- Lighthouse en modo móvil en cada fase, con el objetivo de que la imagen principal cargue en menos de 2,5 segundos.
- Pruebas en el simulador de dispositivos de Chrome y en un teléfono real antes de dar por cerrada cada fase.

## Estructura de carpetas

```text
web-inmobiliaria/
├─ src/
│  ├─ app/
│  │  ├─ (publico)/
│  │  │  ├─ page.tsx                 portada
│  │  │  ├─ propiedades/
│  │  │  │  ├─ page.tsx              listado con filtros
│  │  │  │  └─ [slug]/page.tsx       ficha de la casa
│  │  │  ├─ alquiler/page.tsx
│  │  │  ├─ vender/page.tsx
│  │  │  ├─ contacto/page.tsx
│  │  │  ├─ blog/
│  │  │  └─ legal/
│  │  ├─ admin/
│  │  │  ├─ login/page.tsx
│  │  │  ├─ propiedades/
│  │  │  │  ├─ page.tsx              tabla de casas
│  │  │  │  ├─ nueva/page.tsx
│  │  │  │  └─ [id]/page.tsx         editar y borrar
│  │  │  └─ mensajes/page.tsx
│  │  ├─ layout.tsx
│  │  └─ sitemap.ts
│  ├─ components/
│  │  ├─ ui/                         componentes de shadcn/ui
│  │  ├─ propiedades/                tarjeta, filtros, galería, mapa
│  │  └─ layout/                     cabecera, pie, banner de cookies
│  ├─ db/
│  │  ├─ schema.ts                   tablas de Drizzle
│  │  ├─ index.ts                    conexión
│  │  └─ queries/                    consultas reutilizables
│  ├─ actions/                       acciones de servidor (crear, editar, contacto)
│  ├─ lib/                           validaciones zod, utilidades, cliente de Supabase
│  └─ middleware.ts                  protege /admin
├─ drizzle/                          migraciones
├─ public/                           logo e imágenes fijas
├─ .env.example                      nombres de las variables, sin valores
├─ drizzle.config.ts
├─ package.json
└─ README.md
```

## Hoja de ruta

Cinco fases; al final de cada una la web se puede enseñar funcionando. Las tres primeras ya dan una web que se puede usar.

1. **Base del proyecto.** Proyecto Next.js, conexión a Supabase, tablas con Drizzle y unas diez casas de prueba. Terminada cuando `npm run dev` muestra las casas de prueba en una página.
2. **Web pública.** Portada, listado y ficha con el diseño final y la versión móvil. Terminada cuando se navega de la portada a una ficha desde un teléfono sin tocar nada fuera de su pantalla.
3. **Panel de administración.** Login, tabla de casas, alta, edición y borrado. Terminada cuando una casa creada en el panel aparece en la web pública.
4. **Fotos y filtros.** Subida de varias fotos con portada y orden, y filtros por precio, zona, tipo y dormitorios. Terminada cuando las fotos subidas desde el móvil salen en la galería y los filtros cambian el listado.
4b. **Reseñas.** Formulario público de opiniones, aprobación en el panel y sección de reseñas aprobadas en la portada. Terminada cuando una reseña enviada desde la web aparece en la portada solo después de aprobarla.
5. **Contacto, SEO y publicación.** Formularios, WhatsApp, mapa, páginas legales, metadatos, `sitemap` y despliegue en Vercel con dominio propio. Terminada cuando la web está en una URL pública y los mensajes llegan al panel.

## Requisitos legales pendientes (antes de publicar)

Resumen del 22/11/2026. No es asesoramiento legal: confirmarlo con un gestor o abogado.

| Requisito | Estado | Qué falta |
| --- | --- | --- |
| Aviso legal (LSSI) | Pendiente | Titular (persona o sociedad), NIF/CIF, domicilio, email y teléfono, datos del Registro Mercantil si es sociedad, y registro de agentes inmobiliarios si existe inscripción |
| Política de privacidad (RGPD y LOPDGDD) | Pendiente | Responsable, qué datos se recogen (preguntas, reseñas, datos de reservas), para qué, cuánto tiempo, proveedores (Supabase, Vercel), derechos y reclamación ante la AEPD |
| Enlace a la privacidad en cada formulario | Pendiente | Ya hay casilla de consentimiento; falta enlazar la política |
| Política de cookies | Pendiente | Hoy solo hay cookies técnicas y de preferencia (sesión del panel, idioma y tema): no necesitan banner, pero sí explicarlas. Si se añaden analíticas o mapas de terceros, hará falta banner con "Rechazar" |
| Etiqueta energética en anuncios | Hecho | Obligatoria para publicar, visible en tarjeta y ficha |
| Información sobre cómo se revisan las reseñas | Hecho | Texto en `/opiniones` |
| Contratos de encargado de tratamiento | Pendiente | Aceptar los acuerdos de tratamiento de datos (DPA) de Supabase y Vercel |
| Alquileres: honorarios | Revisar | Con la Ley de Vivienda los gastos de gestión del alquiler los paga el propietario: revisar textos y condiciones |
| Registro de actividades de tratamiento | Pendiente | Documento interno; lo suele preparar el gestor |

## Decisiones pendientes

- Idioma: **decidido**, español (por defecto) e inglés, cada página en un solo idioma. Plan en `web/README.md`.
- Aviso por email cuando llega un mensaje nuevo (hoy solo se guarda en el panel).
- Servicio para enviar emails de aviso (por ejemplo Resend): necesita el dominio.
- Si el blog entra en la primera versión o se deja para después.
- Dominio (el nombre ya está decidido: Tu Casa en Málaga).
- Nombre de la agente, teléfono, WhatsApp y email reales (ahora son provisionales en `web/src/lib/site.ts`).
- Plan de hosting para publicar: Vercel Pro y Supabase Pro, o alternativas (ver `README-consideraciones.md`).
