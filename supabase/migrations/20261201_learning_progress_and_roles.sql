-- Learner-owned cloud-path progress.
create table if not exists public.learning_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  path_id text not null check (path_id in ('aws', 'azure', 'gcp')),
  progress integer not null default 0 check (progress between 0 and 100),
  current_lesson text,
  updated_at timestamptz not null default timezone('utc'::text, now()),
  primary key (user_id, path_id)
);

alter table public.learning_progress enable row level security;
revoke all on table public.learning_progress from anon;
grant select, insert, update on table public.learning_progress to authenticated;

create policy "Learners read their own progress"
  on public.learning_progress for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Learners create their own progress"
  on public.learning_progress for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Learners update their own progress"
  on public.learning_progress for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Admin access is controlled by auth.users.raw_app_meta_data, which cannot be
-- modified by browser clients. Assign role=admin from the Supabase dashboard
-- or a trusted server using the service-role key.
create or replace function public.is_admin()
returns boolean
set search_path = ''
language sql
stable
as $$
  select coalesce((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

create policy "Admins can review learner profiles"
  on public.profiles for select to authenticated
  using ((select public.is_admin()) or (select auth.uid()) = id);

create policy "Admins can review learner progress"
  on public.learning_progress for select to authenticated
  using ((select public.is_admin()) or (select auth.uid()) = user_id);
