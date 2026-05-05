-- Run in Supabase SQL Editor (or supabase db push) once.
-- Stores Notion-style pages/blocks; access tied to auth.users via RLS.

create table if not exists public.pages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null default '',
  icon text,
  cover text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.blocks (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.pages (id) on delete cascade,
  type text not null,
  content text not null default '',
  checked boolean not null default false,
  "order" integer not null
);

create index if not exists pages_user_id_idx on public.pages (user_id);
create index if not exists pages_user_sort_idx on public.pages (user_id, sort_order);
create index if not exists blocks_page_id_idx on public.blocks (page_id);

alter table public.pages enable row level security;
alter table public.blocks enable row level security;

drop policy if exists "pages_select_own" on public.pages;
create policy "pages_select_own"
  on public.pages for select
  using (auth.uid() = user_id);

drop policy if exists "pages_insert_own" on public.pages;
create policy "pages_insert_own"
  on public.pages for insert
  with check (auth.uid() = user_id);

drop policy if exists "pages_update_own" on public.pages;
create policy "pages_update_own"
  on public.pages for update
  using (auth.uid() = user_id);

drop policy if exists "pages_delete_own" on public.pages;
create policy "pages_delete_own"
  on public.pages for delete
  using (auth.uid() = user_id);

drop policy if exists "blocks_select_via_page" on public.blocks;
create policy "blocks_select_via_page"
  on public.blocks for select
  using (
    exists (
      select 1 from public.pages p
      where p.id = blocks.page_id and p.user_id = auth.uid()
    )
  );

drop policy if exists "blocks_insert_via_page" on public.blocks;
create policy "blocks_insert_via_page"
  on public.blocks for insert
  with check (
    exists (
      select 1 from public.pages p
      where p.id = blocks.page_id and p.user_id = auth.uid()
    )
  );

drop policy if exists "blocks_update_via_page" on public.blocks;
create policy "blocks_update_via_page"
  on public.blocks for update
  using (
    exists (
      select 1 from public.pages p
      where p.id = blocks.page_id and p.user_id = auth.uid()
    )
  );

drop policy if exists "blocks_delete_via_page" on public.blocks;
create policy "blocks_delete_via_page"
  on public.blocks for delete
  using (
    exists (
      select 1 from public.pages p
      where p.id = blocks.page_id and p.user_id = auth.uid()
    )
  );
