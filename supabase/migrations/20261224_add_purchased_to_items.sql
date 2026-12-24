alter table public.items
  add column if not exists purchased boolean not null default false;
