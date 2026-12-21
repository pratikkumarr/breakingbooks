-- Breaking Books: book purchases (Razorpay) and a private bucket for paid PDFs.
-- Additive only: creates 1 table and 1 private storage bucket.
-- Does not alter or delete existing tables, policies or data.
-- Run once in Supabase Dashboard -> SQL Editor (after 20261221_study_content.sql, which creates is_admin()).

-- 1. Orders. One row per Razorpay order. Rows are written ONLY by server code
--    using the service role key (no insert/update policies for users).
create table if not exists public.book_orders (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid references auth.users(id) on delete set null,
  email               text,
  book_slug           text not null,
  amount              integer not null check (amount > 0),   -- in paise (₹99 = 9900)
  currency            text not null default 'INR',
  status              text not null default 'created' check (status in ('created', 'paid', 'failed')),
  razorpay_order_id   text not null unique,
  razorpay_payment_id text unique,
  created_at          timestamptz not null default now(),
  paid_at             timestamptz,
  download_count      integer not null default 0,
  last_download_at    timestamptz
);

create index if not exists book_orders_user_idx on public.book_orders (user_id);
create index if not exists book_orders_book_status_idx on public.book_orders (book_slug, status);

alter table public.book_orders enable row level security;

-- Buyers can see their own orders (used for "My Library" and the download check).
create policy "Users read their own book orders"
  on public.book_orders for select
  to authenticated
  using (user_id = auth.uid());

-- Admins can see all orders.
create policy "Admins read all book orders"
  on public.book_orders for select
  to authenticated
  using (public.is_admin());

-- 2. Private bucket for the full book PDFs. No storage policies are added,
--    so only the service role (server code) can read it. Buyers get a
--    short-lived signed link after a server-side ownership check.
insert into storage.buckets (id, name, public)
values ('book-files', 'book-files', false)
on conflict (id) do nothing;
