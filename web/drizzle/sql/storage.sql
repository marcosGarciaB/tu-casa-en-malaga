-- Fotos de las casas en Supabase Storage.
-- Se ejecuta con: npm run db:storage (se puede repetir sin problema).
--
-- {{ADMIN_EMAILS}} lo sustituye scripts/run-sql.ts por la lista de emails de
-- la variable ADMIN_EMAILS (la misma que usa la web para dejar entrar al panel).

-- Carpeta (bucket) pública: cualquiera puede VER las fotos, que es lo que
-- hace la web. Límite de 5 MB por archivo (las fotos llegan ya reducidas a
-- unos 300-600 KB) y solo imágenes.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('propiedades', 'propiedades', true, 5242880, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- SUBIR, CAMBIAR y BORRAR fotos: solo los emails de ADMIN_EMAILS.
-- Antes valía cualquier usuario con sesión; así, aunque el registro de usuarios
-- o el inicio de sesión anónimo estuvieran activos en Supabase, nadie más
-- podría tocar las fotos.

-- Políticas antiguas (se quitan para que no sigan dejando pasar a cualquiera).
drop policy if exists "propiedades: subir con sesion" on storage.objects;
drop policy if exists "propiedades: cambiar con sesion" on storage.objects;
drop policy if exists "propiedades: borrar con sesion" on storage.objects;

drop policy if exists "propiedades: subir (admin)" on storage.objects;
create policy "propiedades: subir (admin)" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'propiedades'
    and lower((select auth.jwt() ->> 'email')) = any (array[{{ADMIN_EMAILS}}])
  );

drop policy if exists "propiedades: cambiar (admin)" on storage.objects;
create policy "propiedades: cambiar (admin)" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'propiedades'
    and lower((select auth.jwt() ->> 'email')) = any (array[{{ADMIN_EMAILS}}])
  );

drop policy if exists "propiedades: borrar (admin)" on storage.objects;
create policy "propiedades: borrar (admin)" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'propiedades'
    and lower((select auth.jwt() ->> 'email')) = any (array[{{ADMIN_EMAILS}}])
  );
