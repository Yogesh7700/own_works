-- Optional future cloud-sync schema. The current MVP runs locally without Supabase.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  skin_tone text,
  undertone text,
  favorite_style text,
  created_at timestamptz not null default now()
);

create table if not exists public.wardrobe_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  category text not null,
  color_name text not null,
  color_hex text not null,
  style text not null default 'Versatile',
  image_path text,
  created_at timestamptz not null default now()
);

create table if not exists public.saved_outfits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  wardrobe_item_ids uuid[] not null,
  occasion text not null default 'Everyday',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.wardrobe_items enable row level security;
alter table public.saved_outfits enable row level security;

create policy "Users manage own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "Users manage own wardrobe" on public.wardrobe_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own outfits" on public.saved_outfits
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
