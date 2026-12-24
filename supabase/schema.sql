-- Gruham Spaces & Design — Stage 3 Database Schema & Row Level Security
-- Run this entire script in your Supabase Dashboard -> SQL Editor -> New Query

-- 1. Admin allowlist (supports multiple admins; no public sign-up)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- Helper function: checks if the current signed-in user is an approved admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;

drop policy if exists "Admins can view admin list" on public.admin_users;
create policy "Admins can view admin list"
  on public.admin_users
  for select
  to authenticated
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Admins can remove other admins" on public.admin_users;
create policy "Admins can remove other admins"
  on public.admin_users
  for delete
  to authenticated
  using (public.is_admin() and user_id <> auth.uid());

-- Helper RPC so an existing admin can add another admin by email from /studio-portal
create or replace function public.add_admin_by_email(target_email text)
returns text
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  found_id uuid;
  clean_email text := lower(trim(target_email));
begin
  if not public.is_admin() then
    raise exception 'Only admins can add other admins.';
  end if;

  if clean_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$' then
    raise exception 'Please enter a valid email address.';
  end if;

  select id into found_id
  from auth.users
  where lower(email) = clean_email
  limit 1;

  if found_id is null then
    raise exception 'No user found with email %. Create them in Supabase Authentication -> Users first.', clean_email;
  end if;

  insert into public.admin_users (user_id, email)
  values (found_id, clean_email)
  on conflict (user_id) do nothing;

  return 'Admin added: ' || clean_email;
end;
$$;

revoke all on function public.add_admin_by_email(text) from public;
grant execute on function public.add_admin_by_email(text) to authenticated;

-- 2. Projects & Design Concepts
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null check (char_length(trim(category)) between 1 and 60),
  status text not null default 'Design concept' check (status in ('Design concept', 'Completed project')),
  summary text not null default '',
  description text not null default '',
  highlights jsonb not null default '[]'::jsonb,
  image_url text not null,
  gallery_images jsonb not null default '[]'::jsonb,
  before_image_url text,
  after_image_url text,
  before_caption text,
  after_caption text,
  featured boolean not null default false,
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.projects
  add column if not exists gallery_images jsonb not null default '[]'::jsonb;

alter table public.projects
  drop constraint if exists projects_category_check;

alter table public.projects enable row level security;

drop policy if exists "Public can view published projects" on public.projects;
create policy "Public can view published projects"
  on public.projects
  for select
  to anon, authenticated
  using (published = true or public.is_admin());

drop policy if exists "Only admins can insert projects" on public.projects;
create policy "Only admins can insert projects"
  on public.projects
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Only admins can update projects" on public.projects;
create policy "Only admins can update projects"
  on public.projects
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Only admins can delete projects" on public.projects;
create policy "Only admins can delete projects"
  on public.projects
  for delete
  to authenticated
  using (public.is_admin());

-- 3. Services
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  number text not null,
  title text not null,
  summary text not null,
  details jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.services enable row level security;

drop policy if exists "Public can view published services" on public.services;
create policy "Public can view published services"
  on public.services
  for select
  to anon, authenticated
  using (published = true or public.is_admin());

drop policy if exists "Only admins can manage services" on public.services;
create policy "Only admins can manage services"
  on public.services
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 4. Editable Site Text & Contact Details
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
  on public.site_settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Only admins can manage site settings" on public.site_settings;
create policy "Only admins can manage site settings"
  on public.site_settings
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 5. Visitor Enquiries (Contact Form & Studio CRM)
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 120),
  phone text not null check (char_length(trim(phone)) between 6 and 40),
  email text check (email is null or char_length(email) <= 160),
  space_type text not null default 'Residential' check (char_length(trim(space_type)) between 1 and 100),
  message text not null check (char_length(trim(message)) between 1 and 3000),
  is_read boolean not null default false,
  stage text not null default 'new' check (stage in ('new', 'contacted', 'consultation', 'proposal', 'won', 'archived')),
  priority text not null default 'normal' check (priority in ('low', 'normal', 'high', 'urgent')),
  starred boolean not null default false,
  follow_up_at date,
  budget_range text,
  admin_notes text not null default '',
  created_at timestamptz not null default now()
);

-- Safe upgrade for existing databases (run if upgrading an older schema)
alter table public.enquiries add column if not exists stage text not null default 'new';
alter table public.enquiries add column if not exists priority text not null default 'normal';
alter table public.enquiries add column if not exists starred boolean not null default false;
alter table public.enquiries add column if not exists follow_up_at date;
alter table public.enquiries add column if not exists budget_range text;
alter table public.enquiries add column if not exists admin_notes text not null default '';

alter table public.enquiries enable row level security;

drop policy if exists "Anyone can submit an enquiry" on public.enquiries;
create policy "Anyone can submit an enquiry"
  on public.enquiries
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Only admins can read enquiries" on public.enquiries;
create policy "Only admins can read enquiries"
  on public.enquiries
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Only admins can update enquiries" on public.enquiries;
create policy "Only admins can update enquiries"
  on public.enquiries
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Only admins can delete enquiries" on public.enquiries;
create policy "Only admins can delete enquiries"
  on public.enquiries
  for delete
  to authenticated
  using (public.is_admin());

-- 6. Storage bucket for project photos
insert into storage.buckets (id, name, public)
values ('project-photos', 'project-photos', true)

on conflict (id) do nothing;

drop policy if exists "Public can view project photos" on storage.objects;
create policy "Public can view project photos"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'project-photos');

drop policy if exists "Only admins can upload project photos" on storage.objects;
create policy "Only admins can upload project photos"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'project-photos' and public.is_admin());

drop policy if exists "Only admins can delete project photos" on storage.objects;
create policy "Only admins can delete project photos"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'project-photos' and public.is_admin());
