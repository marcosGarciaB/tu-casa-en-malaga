-- Fotos de las casas en Supabase Storage.
-- Se ejecuta con: npm run db:storage (se puede repetir sin problema).

-- Carpeta (bucket) pública: cualquiera puede VER las fotos, que es lo que
-- hace la web. Límite de 5 MB por archivo (las fotos llegan ya reducidas a
-- unos 300-600 KB) y solo imágenes.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('propiedades', 'propiedades', true, 5242880, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- SUBIR, CAMBIAR y BORRAR fotos: solo usuarios con sesión iniciada.
-- Como el registro de usuarios está desactivado, solo existe el administrador.
-- (La web además comprueba ADMIN_EMAILS antes de guardar nada en la base de datos.)
drop policy if exists "propiedades: subir con sesion" on storage.objects;
create policy "propiedades: subir con sesion" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'propiedades');

drop policy if exists "propiedades: cambiar con sesion" on storage.objects;
create policy "propiedades: cambiar con sesion" on storage.objects
  for update to authenticated
  using (bucket_id = 'propiedades');

drop policy if exists "propiedades: borrar con sesion" on storage.objects;
create policy "propiedades: borrar con sesion" on storage.objects
  for delete to authenticated
  using (bucket_id = 'propiedades');
