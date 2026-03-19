-- Supabase SQL Editor で実行してください

-- ========================================
-- 担当者マスタ
-- ========================================
create table staff (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  created_at timestamp with time zone default now()
);

alter table staff enable row level security;
create policy "Allow all access on staff" on staff
  for all using (true) with check (true);

-- ========================================
-- 報告テーブル
-- ========================================
create table reports (
  id uuid default gen_random_uuid() primary key,
  site_name text not null,
  work_date date not null,
  staff_id uuid references staff(id),
  staff_name text not null,
  before_image_url text,
  after_image_url text,
  before_comment text,
  after_comment text,
  notes text,
  customer_email text,
  public_token text unique default gen_random_uuid()::text,
  customer_confirmed boolean default false,
  customer_confirmed_at timestamp with time zone,
  created_at timestamp with time zone default now()
);

alter table reports enable row level security;
create policy "Allow all access on reports" on reports
  for all using (true) with check (true);

-- ========================================
-- 画像ストレージバケット
-- ========================================
insert into storage.buckets (id, name, public)
values ('report-images', 'report-images', true);

create policy "Allow public upload" on storage.objects
  for insert with check (bucket_id = 'report-images');

create policy "Allow public read" on storage.objects
  for select using (bucket_id = 'report-images');
