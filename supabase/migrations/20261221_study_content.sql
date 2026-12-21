-- Breaking Books: study content (notes + quizzes) and quiz attempts.
-- Additive only: creates 3 new tables. Does not alter or delete existing tables or data.
-- Run once in Supabase Dashboard -> SQL Editor.

-- Helper: is the current user an admin? (SECURITY DEFINER so it works under RLS)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Helper: does this lesson belong to a published course?
create or replace function public.lesson_is_public(p_lesson_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.lessons l
    join public.courses c on c.id = l.course_id
    where l.id = p_lesson_id and c.published = true
  );
$$;

-- 1. Revision notes: one document per lesson, written in the Breaking Books notes format.
create table if not exists public.lesson_notes (
  lesson_id  uuid primary key references public.lessons(id) on delete cascade,
  body       text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.lesson_notes enable row level security;

create policy "Notes of published lessons are public"
  on public.lesson_notes for select
  using (public.lesson_is_public(lesson_id) or public.is_admin());

create policy "Admins manage notes"
  on public.lesson_notes for all
  using (public.is_admin())
  with check (public.is_admin());

-- 2. Quiz questions: multiple choice (mcq) and assertion-reason (ar).
create table if not exists public.quiz_questions (
  id            uuid primary key default gen_random_uuid(),
  lesson_id     uuid not null references public.lessons(id) on delete cascade,
  position      integer not null default 0,
  kind          text not null default 'mcq' check (kind in ('mcq', 'ar')),
  topic         text,
  question      text not null,
  options       text[] not null check (array_length(options, 1) between 2 and 6),
  correct_index smallint not null check (correct_index >= 0 and correct_index < array_length(options, 1)),
  explanation   text,
  created_at    timestamptz not null default now()
);

create index if not exists quiz_questions_lesson_idx on public.quiz_questions (lesson_id, position);

alter table public.quiz_questions enable row level security;

create policy "Questions of published lessons are public"
  on public.quiz_questions for select
  using (public.lesson_is_public(lesson_id) or public.is_admin());

create policy "Admins manage questions"
  on public.quiz_questions for all
  using (public.is_admin())
  with check (public.is_admin());

-- 3. Quiz attempts: a logged-in student's scores. Students see and add only their own.
create table if not exists public.quiz_attempts (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lesson_id  uuid not null references public.lessons(id) on delete cascade,
  score      integer not null check (score >= 0),
  total      integer not null check (total > 0 and score <= total),
  created_at timestamptz not null default now()
);

create index if not exists quiz_attempts_user_idx on public.quiz_attempts (user_id, created_at desc);

alter table public.quiz_attempts enable row level security;

create policy "Students read own attempts"
  on public.quiz_attempts for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Students add own attempts"
  on public.quiz_attempts for insert
  with check (auth.uid() = user_id and public.lesson_is_public(lesson_id));
