# Consideraciones antes de publicar la web

Lo que conviene tener en cuenta al hacer y publicar la web inmobiliaria, pensado para alguien que programa pero no ha desplegado muchas webs. Complementa a `README.md` (el modelo del proyecto).

Datos consultados el 22 de noviembre de 2026. Los precios y condiciones de Vercel y Supabase cambian: confírmalos en sus páginas antes de contratar. Lo legal no es asesoramiento: revísalo con un gestor o abogado.

## 1. Imprescindible antes de publicar

### Plan de Vercel

- La cuenta actual es Hobby, y ese plan está limitado a uso personal y no comercial. Una web que promociona un negocio cuenta como comercial.
- Para publicar la web del negocio hace falta el plan Pro, desde 20 dólares por asiento al mes, con uso adicional aparte.
- Hobby sirve mientras se desarrolla con datos de prueba. Antes de enseñar la web a clientes, pasar a Pro.

### Etiqueta de eficiencia energética

- En España, la calificación energética debe aparecer en la publicidad de venta o alquiler de inmuebles, también en las webs de las agencias. No mostrarla puede suponer sanciones.
- Consecuencia para el proyecto: la tabla `properties` lleva un campo `energy_rating` (A a G), se muestra en la tarjeta y en la ficha, y el panel no deja pasar una casa a `published` sin él.

### Protección de datos

- Los formularios recogen nombre, teléfono y email: son datos personales.
- Hace falta política de privacidad, aviso legal con los datos del negocio y una casilla de consentimiento en cada formulario.
- El banner de cookies debe permitir rechazar, y no se cargan analíticas ni otros servicios hasta que se acepten.
- Elegir una región de la Unión Europea al crear el proyecto de Supabase.
- Los detalles de la normativa no están verificados aquí: consultarlos con un gestor.

### Dominio y correo

- Comprar un dominio propio y configurarlo en Vercel (cambios de DNS).
- Usar correo con el dominio del negocio para los avisos y el contacto.

## 2. Datos y entornos

### Dos entornos

- Dos proyectos de Supabase: uno de desarrollo y otro de producción.
- Nunca se prueba con la base de datos real. Las variables de entorno de cada una van separadas en Vercel.

### Límites del plan gratuito de Supabase

- Los proyectos gratuitos se pausan tras una semana de poca actividad.
- El plan gratuito no incluye copias de seguridad automáticas.
- El plan Pro, desde 25 dólares al mes, incluye copias diarias con 7 días de retención y no pausa los proyectos.
- Para producción con casas y mensajes reales, plantear el plan Pro o hacer copias manuales con regularidad.

### Coste estimado de producción

| Concepto | Coste mínimo |
| --- | --- |
| Vercel Pro | 20 $ al mes |
| Supabase Pro | 25 $ al mes |
| Dominio | Por consultar (se paga al año) |

Desarrollo y pruebas, con planes gratuitos: 0 $.

## 3. Que no se pierdan contactos

- Si los mensajes solo se guardan en el panel, un cliente puede esperar días sin respuesta porque nadie mira el panel.
- Añadir un aviso por email (o por WhatsApp) cuando llega un mensaje nuevo. Está en las decisiones pendientes de `README.md`.
- Marcar en el panel los mensajes sin leer, como ya prevé el campo `is_read`.

## 4. Seguridad

- Repositorio de GitHub privado.
- El archivo `.env` va en `.gitignore`. Se sube solo `.env.example`, con los nombres de las variables.
- Las claves viven en Vercel y en Supabase. La clave de servicio de Supabase nunca llega al navegador.
- Reglas de acceso en Supabase (Row Level Security): solo el administrador escribe y el público solo lee casas con estado `published`.
- Contraseñas fuertes y verificación en dos pasos en Vercel, Supabase, GitHub y el registrador del dominio.
- Comprobación contra spam en los formularios, y límite de tipo y peso en la subida de fotos.

## 5. Visibilidad en Google

- Cada casa con su URL, título y descripción propios.
- Sitemap, que ya está en la estructura del proyecto (`sitemap.ts`).
- Dar de alta la web en Google Search Console y crear el perfil de Google Business del negocio.
- Textos alternativos en las fotos.
- Páginas o filtros por zona para aparecer en búsquedas locales.

## 6. Calidad del contenido

- Fotos reales y comprimidas, con un límite de peso al subirlas.
- Marcar las casas como `reserved` o `sold` en lugar de borrarlas, para no dejar enlaces rotos en Google.
- Datos de cada casa completos y actualizados: una casa vendida que sigue publicada genera contactos inútiles.
- Probar en un teléfono real, no solo en el simulador.
- Accesibilidad básica: contraste suficiente, navegación con teclado y textos alternativos.

## 7. Cómo desplegar por primera vez

1. Subir el proyecto a un repositorio privado de GitHub.
2. Crear el proyecto de Supabase de producción (región UE) y ejecutar las migraciones de Drizzle.
3. Importar el repositorio en Vercel y añadir las variables de entorno.
4. Desplegar. Desde ahí, cada cambio en la rama principal se publica solo y las demás ramas generan una vista previa.
5. Añadir el dominio en Vercel y configurar el DNS.
6. Pasar la lista de comprobación de abajo.

## 8. Lista de comprobación antes de publicar

- [ ] Plan de Vercel Pro activo
- [ ] Supabase de producción creado en región UE, con plan y copias decididos
- [ ] Etiqueta energética obligatoria en el panel y visible en tarjeta y ficha
- [ ] Política de privacidad, aviso legal y cookies completados con los datos del negocio
- [ ] Casilla de consentimiento en los formularios
- [ ] Aviso por email al recibir un mensaje
- [ ] Reglas de acceso de Supabase probadas con un usuario sin sesión
- [ ] Verificación en dos pasos en todas las cuentas
- [ ] Dominio y correo configurados
- [ ] Lighthouse en móvil revisado y prueba en un teléfono real
- [ ] Sitemap enviado a Google Search Console

## Cambios que esto implica en el modelo del proyecto

- Campo nuevo `energy_rating` en `properties`, obligatorio para publicar.
- Aviso por email en la acción de servidor que guarda los mensajes.
- Dos proyectos de Supabase, con variables de entorno separadas.

## Fuentes

- Vercel, plan Hobby: https://vercel.com/docs/plans/hobby
- Vercel, planes y precios: https://vercel.com/pricing
- Supabase, precios: https://supabase.com/pricing
- Supabase, pausa de proyectos gratuitos: https://supabase.com/docs/guides/platform/free-project-pausing
- Etiqueta energética en la publicidad (MITECO): https://www.miteco.gob.es/es/prensa/210601npcertificacionenergeticaedificios_tcm30-527122.pdf
- Etiqueta energética en webs de agencias: https://www.certicalia.com/blog/donde-colocar-la-etiqueta-del-certificado-energetico
