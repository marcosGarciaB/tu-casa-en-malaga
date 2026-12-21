-- Búsqueda por texto sin tener en cuenta tildes ("malaga" encuentra "Málaga").
-- Se ejecuta con: npm run db:search (se puede repetir).
create extension if not exists unaccent with schema extensions;

-- unaccent() no es "immutable"; esta envoltura sí, para poder usarla en consultas.
create or replace function public.f_unaccent(text)
returns text
language sql
immutable
parallel safe
strict
set search_path = ''
as $$ select extensions.unaccent('extensions.unaccent'::regdictionary, $1) $$;
