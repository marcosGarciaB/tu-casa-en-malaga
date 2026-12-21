# Ajustes de seguridad en Supabase y Vercel

Son cosas que se hacen en los paneles web de cada servicio, no en el código. Se hacen a mano, **una vez en el proyecto de desarrollo y otra en el de producción**. Los menús cambian de nombre de vez en cuando: si algo no coincide, busca el equivalente.

Última revisión: 21/12/2026.

## 0. Antes de nada: crear la tabla de intentos de login

La rama `dev/security` añade la tabla `login_attempts` (guarda los intentos fallidos de entrada al panel). Hay que crearla en cada base de datos:

```
npm run db:push
```

Si se te olvida, el panel sigue funcionando; solo falta el freno de intentos.

## 1. Supabase: cerrar el registro público

La web no necesita que nadie se registre: el único usuario es el administrador, y ya existe.

1. Supabase → tu proyecto → **Authentication** → **Sign In / Providers**.
2. Desactiva **Allow new users to sign up**.
3. Guarda.

Con eso, solo pueden entrar los usuarios que ya existen. Si algún día quieres otro administrador, se crea desde **Authentication → Users** y además hay que añadir su email en `ADMIN_EMAILS` (en Vercel y en `.env.local`) y volver a lanzar `npm run db:storage`.

Aunque alguien se registrara, el panel no le dejaría entrar (hace falta estar en `ADMIN_EMAILS`), pero así no se llena la lista de usuarios de basura.

## 2. Supabase: desactivar los accesos anónimos

En la misma pantalla (**Authentication → Sign In / Providers**), comprueba que **Allow anonymous sign-ins** está desactivado. La web no lo usa.

## 3. Supabase: proteger TU cuenta de Supabase con verificación en dos pasos

Esto protege el panel de Supabase (la base de datos entera), que es más delicado que el panel de la web.

1. Supabase → tu cuenta (arriba a la derecha) → **Account settings** → **Security**.
2. Activa la verificación en dos pasos con una app de autenticación.
3. **Guarda los códigos de recuperación** en un sitio seguro: se muestran una sola vez.

Haz lo mismo en **GitHub** y **Vercel** (Ajustes de la cuenta → seguridad). Son las tres puertas de entrada a la web.

## 4. Vercel: límite de peticiones en el login del panel

Es un freno adicional por delante del que ya tiene el código. Funciona en todos los planes; en el plan gratuito (Hobby) solo se permite **una** regla de este tipo por proyecto, así que mejor que sea esta.

1. Vercel → tu proyecto → **Firewall** → **Configure** → **+ New Rule**.
2. Nombre: `login-admin`.
3. Condiciones (todas a la vez): **Request Path** igual a `/admin/login` y **Method** igual a `POST`.
4. Acción **Then: Rate Limit**. Algo razonable: 10 peticiones por minuto por IP.
5. Si es la primera vez, te enseña un aviso de precios del límite de peticiones: léelo y continúa.
6. **Save Rule** y después **publica los cambios** (el panel te lo pide arriba).

Consejo: si quieres ir con calma, empieza con la acción "Log" y mira unos días el tráfico antes de bloquear.

## 5. Vercel: variables de entorno

En **Settings → Environment Variables** comprueba que existen (al menos en Production): `DATABASE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` y `ADMIN_EMAILS`.

**Nunca** pongas `ALLOW_SEED` en Vercel: es el freno que impide cargar casas de prueba en la base real.

## 6. Contraseña del administrador

Larga (una frase de 4 o 5 palabras sirve), única (que no se use en ningún otro sitio) y guardada en un gestor de contraseñas.

## Lo que NO es un simple interruptor: verificación en dos pasos del panel de la web

Supabase ofrece verificación en dos pasos (TOTP) para los usuarios de TU web, pero **no se activa con un botón en su panel**: hay que programarla en la web (pantalla para registrar la app de autenticación y pantalla para pedir el código al entrar). Es una mejora que se puede hacer en una rama aparte si quieres un panel más blindado.
