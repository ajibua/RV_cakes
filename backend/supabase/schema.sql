-- RV Cakes & Pastries — Production Supabase PostgreSQL Schema & Storage Setup
-- Run this inside the Supabase SQL Editor.

create extension if not exists "pgcrypto";

-- 1. Single-row shop & academy configuration (managed via /admin)
create table if not exists public.shop_settings (
  id integer primary key default 1 check (id = 1),
  company_name text not null default 'RV Cakes & Pastries',
  tagline text not null default '',
  story text not null default '',
  mission text not null default '',
  email text not null default '',
  phone text not null default '',
  whatsapp text not null default '',
  telegram_handle text not null default '',
  address text not null default '',
  instagram text not null default '',
  open_time text not null default '08:00',
  close_time text not null default '19:00',
  accepting_orders boolean not null default true,
  students_taught integer not null default 0 check (students_taught >= 0),
  students_graduated integer not null default 0 check (students_graduated >= 0),
  cohorts_completed integer not null default 0 check (cohorts_completed >= 0),
  years_experience integer not null default 0 check (years_experience >= 0),
  updated_at timestamptz not null default now()
);

-- 2. Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  category text not null,
  description text not null default '',
  price integer not null default 0 check (price >= 0),
  available boolean not null default true,
  featured boolean not null default false,
  image_url text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products (category);
create index if not exists products_sort_idx on public.products (sort_order asc, created_at desc);

-- 3. Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  customer_name text not null,
  phone text not null,
  email text not null default '',
  needed_date text not null,
  delivery_type text not null default 'pickup' check (delivery_type in ('pickup', 'delivery')),
  delivery_address text not null default '',
  note text not null default '',
  items jsonb not null default '[]'::jsonb,
  total integer not null default 0 check (total >= 0),
  status text not null default 'new' check (status in ('new', 'confirmed', 'baking', 'ready', 'delivered', 'cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists orders_code_idx on public.orders (order_code);
create index if not exists orders_created_idx on public.orders (created_at desc);

-- 4. Custom Cakes & Events Gallery
create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  caption text not null default '',
  image_url text not null default '',
  featured boolean not null default true,
  created_at timestamptz not null default now()
);

-- 5. Training Academy Programs
create table if not exists public.training_programs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  level text not null default 'Beginner',
  duration text not null default '',
  schedule text not null default '',
  fee integer not null default 0 check (fee >= 0),
  next_start_date text not null default '',
  description text not null default '',
  curriculum jsonb not null default '[]'::jsonb,
  image_url text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 6. Graduates Showcase
create table if not exists public.graduates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  cohort text not null default '',
  program_title text not null default '',
  story text not null default '',
  business_name text not null default '',
  photo_url text not null default '',
  featured boolean not null default true,
  created_at timestamptz not null default now()
);

-- 7. Academy Student Enrollments
create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  program_id text not null,
  program_title text not null default '',
  full_name text not null,
  phone text not null,
  email text not null,
  preferred_start text not null default '',
  experience_level text not null default '',
  note text not null default '',
  status text not null default 'pending' check (status in ('pending', 'contacted', 'enrolled', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists enrollments_created_idx on public.enrollments (created_at desc);

-- 8. Customer & Graduate Testimonials
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  author_name text not null,
  role text not null default 'Customer',
  quote text not null,
  rating integer not null default 5 check (rating between 1 and 5),
  featured boolean not null default true,
  created_at timestamptz not null default now()
);

-- Security: Enable Row Level Security on all tables.
-- The Express backend connects with SUPABASE_SERVICE_ROLE_KEY (bypasses RLS),
-- while direct public/anon key access via Supabase REST is blocked by default.
alter table public.shop_settings enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.gallery_items enable row level security;
alter table public.training_programs enable row level security;
alter table public.graduates enable row level security;
alter table public.enrollments enable row level security;
alter table public.testimonials enable row level security;

-- Storage Bucket for uploaded photos (products, gallery, programs, graduates)
insert into storage.buckets (id, name, public)
values ('rv-media', 'rv-media', true)
on conflict (id) do nothing;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects' and policyname = 'Public read rv-media'
  ) then
    create policy "Public read rv-media"
      on storage.objects for select
      using (bucket_id = 'rv-media');
  end if;
end $$;

-- Minimal clean configuration row (no mock products, programs, or fake numbers)
insert into public.shop_settings (id, company_name)
values (1, 'RV Cakes & Pastries')
on conflict (id) do nothing;
