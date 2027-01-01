-- ============================================================
-- Anı Küreleri (Luma) — Supabase Veritabanı & Depolama Şeması
-- Bu dosyanın tamamını Supabase Dashboard > SQL Editor kısmına
-- yapıştırıp "Run" butonuna basmanız yeterlidir.
-- ============================================================

-- 1. PROFILES TABLOSU
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text not null,
  avatar_url text,
  friend_code text unique not null,
  created_at timestamptz not null default now()
);

-- 2. FRIENDSHIPS TABLOSU
create table if not exists public.friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  addressee_id uuid not null references public.profiles(id) on delete cascade,
  status text not null check (status in ('pending', 'accepted')) default 'pending',
  created_at timestamptz not null default now(),
  constraint friendships_no_self check (requester_id <> addressee_id),
  constraint friendships_unique_pair unique (requester_id, addressee_id)
);

-- 3. MEMORY_ORBS TABLOSU
create table if not exists public.memory_orbs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  date text not null, -- YYYY-MM-DD
  emotions jsonb not null default '[]'::jsonb,
  note text not null default '',
  location text,
  photo_urls text[] not null default '{}',
  visibility text not null check (visibility in ('private', 'friends')) default 'private',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint memory_orbs_user_date_unique unique (user_id, date)
);

-- 4. ORB_REACTIONS TABLOSU
create table if not exists public.orb_reactions (
  id uuid primary key default gen_random_uuid(),
  orb_id uuid not null references public.memory_orbs(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  emoji text not null,
  created_at timestamptz not null default now(),
  constraint orb_reactions_unique unique (orb_id, user_id, emoji)
);

-- Yardımcı fonksiyon: İki kullanıcı arkadaş mı?
create or replace function public.are_friends(u1 uuid, u2 uuid)
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.friendships f
    where f.status = 'accepted'
      and ((f.requester_id = u1 and f.addressee_id = u2)
        or (f.requester_id = u2 and f.addressee_id = u1))
  );
$$;

-- Yeni kullanıcı kayıt olunca otomatik profil & benzersiz arkadaş kodu üret
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base_name text;
  gen_code text;
begin
  base_name := coalesce(
    nullif(trim(new.raw_user_meta_data->>'display_name'), ''),
    split_part(new.email, '@', 1),
    'Kullanici'
  );
  gen_code := 'LUMA-' || upper(substr(md5(new.id::text || clock_timestamp()::text), 1, 5));

  insert into public.profiles (id, username, display_name, friend_code)
  values (
    new.id,
    lower(regexp_replace(base_name, '[^a-zA-Z0-9_]', '', 'g')) || '_' || substr(md5(new.id::text), 1, 4),
    base_name,
    gen_code
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- ROW LEVEL SECURITY (RLS) POLİTİKALARI
-- ============================================================
alter table public.profiles enable row level security;
alter table public.friendships enable row level security;
alter table public.memory_orbs enable row level security;
alter table public.orb_reactions enable row level security;

-- Profiles: Giriş yapmış kullanıcılar arkadaş eklemek için profilleri arayabilir
drop policy if exists "profiles_select_auth" on public.profiles;
create policy "profiles_select_auth" on public.profiles
  for select to authenticated using (true);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check (auth.uid() = id);

-- Friendships: Sadece taraflar görebilir, istek atabilir, kabul edebilir veya silebilir
drop policy if exists "friendships_select_own" on public.friendships;
create policy "friendships_select_own" on public.friendships
  for select to authenticated
  using (auth.uid() = requester_id or auth.uid() = addressee_id);

drop policy if exists "friendships_insert_requester" on public.friendships;
create policy "friendships_insert_requester" on public.friendships
  for insert to authenticated
  with check (auth.uid() = requester_id);

drop policy if exists "friendships_update_addressee" on public.friendships;
create policy "friendships_update_addressee" on public.friendships
  for update to authenticated
  using (auth.uid() = addressee_id);

drop policy if exists "friendships_delete_party" on public.friendships;
create policy "friendships_delete_party" on public.friendships
  for delete to authenticated
  using (auth.uid() = requester_id or auth.uid() = addressee_id);

-- Memory Orbs: Kendi kürelerin + arkadaşlarının sadece 'friends' görünürlüklü küreleri
drop policy if exists "orbs_select_own_or_friends" on public.memory_orbs;
create policy "orbs_select_own_or_friends" on public.memory_orbs
  for select to authenticated
  using (
    auth.uid() = user_id
    or (visibility = 'friends' and public.are_friends(auth.uid(), user_id))
  );

drop policy if exists "orbs_insert_own" on public.memory_orbs;
create policy "orbs_insert_own" on public.memory_orbs
  for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "orbs_update_own" on public.memory_orbs;
create policy "orbs_update_own" on public.memory_orbs
  for update to authenticated
  using (auth.uid() = user_id);

drop policy if exists "orbs_delete_own" on public.memory_orbs;
create policy "orbs_delete_own" on public.memory_orbs
  for delete to authenticated
  using (auth.uid() = user_id);

-- Orb Reactions: Küreyi görebilenler tepkileri görebilir ve kendi tepkisini ekleyip silebilir
drop policy if exists "reactions_select_visible" on public.orb_reactions;
create policy "reactions_select_visible" on public.orb_reactions
  for select to authenticated
  using (
    exists (
      select 1 from public.memory_orbs o
      where o.id = orb_id
        and (o.user_id = auth.uid() or (o.visibility = 'friends' and public.are_friends(auth.uid(), o.user_id)))
    )
  );

drop policy if exists "reactions_insert_own" on public.orb_reactions;
create policy "reactions_insert_own" on public.orb_reactions
  for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "reactions_delete_own" on public.orb_reactions;
create policy "reactions_delete_own" on public.orb_reactions
  for delete to authenticated
  using (auth.uid() = user_id);

-- ============================================================
-- STORAGE BUCKET: orb-photos (Anı Fotoğrafları)
-- ============================================================
insert into storage.buckets (id, name, public)
values ('orb-photos', 'orb-photos', true)
on conflict (id) do nothing;

drop policy if exists "orb_photos_public_read" on storage.objects;
create policy "orb_photos_public_read" on storage.objects
  for select to public
  using (bucket_id = 'orb-photos');

drop policy if exists "orb_photos_auth_upload" on storage.objects;
create policy "orb_photos_auth_upload" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'orb-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "orb_photos_own_delete" on storage.objects;
create policy "orb_photos_own_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'orb-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Realtime aktif et (Yeni arkadaş küreleri ve tepkiler anında düşsün)
alter publication supabase_realtime add table public.memory_orbs;
alter publication supabase_realtime add table public.orb_reactions;
alter publication supabase_realtime add table public.friendships;
