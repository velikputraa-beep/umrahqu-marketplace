-- Skema akun & pesanan marketplace UmrahQu.
-- Jalankan di Supabase Studio > SQL Editor proyek pheinjqzezmjucszzjvo.
-- Dibaca/ditulis oleh src/lib/session.js dan src/lib/bookings.js
-- lewat publishable key (role authenticated setelah login).

create table if not exists public.mp_bookings (
  code          text primary key,
  package_slug  text not null,
  package_title text not null,
  travel_name   text not null,
  travel_slug   text not null,
  status        text not null default 'Menunggu',
  pax           integer not null default 1 check (pax between 1 and 20),
  price         text not null,
  date          text not null,
  month         text not null,
  detail        jsonb not null default '{}'::jsonb,
  created_at    timestamptz not null default now()
);

-- Pesan hanya boleh milik akun yang login. Baris lama tanpa user_id tetap ada
-- sampai data test dibersihkan; tidak ada lagi jalur anonim setelah RLS aktif.
alter table public.mp_bookings
  add column if not exists user_id uuid references auth.users (id) on delete cascade;

create index if not exists mp_bookings_created_at_desc
  on public.mp_bookings (created_at desc);
create index if not exists mp_bookings_package_slug
  on public.mp_bookings (package_slug);
create index if not exists mp_bookings_user_id
  on public.mp_bookings (user_id);

-- Mirror profil auth.users supaya akun hasil daftar terlihat sebagai baris
-- di database dan bisa dipantau realtime. auth.users tidak boleh disentuh langsung.
create table if not exists public.mp_profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text not null,
  full_name   text not null default '',
  phone       text not null default '',
  created_at  timestamptz not null default now()
);

-- Proyek dataumroh perlu grant eksplisit: tanpa ini PostgREST membalas
-- 42501 "permission denied for table ..." untuk role authenticated.
grant usage on schema public to anon, authenticated;
grant select, insert, update on public.mp_bookings to authenticated;
grant select, insert, update on public.mp_profiles to authenticated;

alter table public.mp_bookings enable row level security;
alter table public.mp_profiles enable row level security;

-- Satu akun hanya melihat dan menulis barisnya sendiri.
drop policy if exists "mp_bookings_anon_read" on public.mp_bookings;
drop policy if exists "mp_bookings_anon_insert" on public.mp_bookings;
drop policy if exists "mp_bookings_anon_update" on public.mp_bookings;
drop policy if exists "mp_bookings_own_read" on public.mp_bookings;
drop policy if exists "mp_bookings_own_insert" on public.mp_bookings;
drop policy if exists "mp_bookings_own_update" on public.mp_bookings;

create policy "mp_bookings_own_read"
  on public.mp_bookings for select
  to authenticated
  using (auth.uid() = user_id);

create policy "mp_bookings_own_insert"
  on public.mp_bookings for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "mp_bookings_own_update"
  on public.mp_bookings for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "mp_profiles_own_read" on public.mp_profiles;
drop policy if exists "mp_profiles_own_insert" on public.mp_profiles;
drop policy if exists "mp_profiles_own_update" on public.mp_profiles;

create policy "mp_profiles_own_read"
  on public.mp_profiles for select
  to authenticated
  using (auth.uid() = id);

create policy "mp_profiles_own_insert"
  on public.mp_profiles for insert
  to authenticated
  with check (auth.uid() = id);

create policy "mp_profiles_own_update"
  on public.mp_profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Realtime: dashboard menerima INSERT/UPDATE pesanan milik akun yang login.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'mp_bookings'
  ) then
    alter publication supabase_realtime add table public.mp_bookings;
  end if;
end
$$;
