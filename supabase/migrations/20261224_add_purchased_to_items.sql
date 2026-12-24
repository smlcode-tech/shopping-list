-- Mevcut veritabanları için yıkıcı olmayan satın alma durumunu ve miktar/birim alanlarını ekler.
-- purchased: Varsayılan false; quantity: Varsayılan 1; unit: Varsayılan adet.
alter table public.items
  add column if not exists purchased boolean not null default false;

alter table public.items
  add column if not exists quantity numeric(12,3) not null default 1,
  add column if not exists unit text not null default 'adet';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'items_quantity_positive' and conrelid = 'public.items'::regclass
  ) then
    alter table public.items
      add constraint items_quantity_positive check (quantity > 0);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'items_unit_valid' and conrelid = 'public.items'::regclass
  ) then
    alter table public.items
      add constraint items_unit_valid check (unit in ('adet','kilo'));
  end if;
end $$;
