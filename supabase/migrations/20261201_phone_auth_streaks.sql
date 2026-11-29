-- Support phone-based Supabase accounts and secure visit-based streaks.
alter table public.profiles alter column email drop not null;
alter table public.profiles add column if not exists phone text unique;
alter table public.profiles add column if not exists last_visit_date date;
alter table public.profiles add column if not exists streak_count integer not null default 0 check (streak_count >= 0);
alter table public.profiles add column if not exists longest_streak integer not null default 0 check (longest_streak >= 0);

create or replace function public.handle_new_user()
returns trigger
set search_path = ''
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id, email, phone, full_name)
  values (new.id, new.email, new.phone, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do update
    set email = excluded.email,
        phone = excluded.phone,
        full_name = coalesce(excluded.full_name, public.profiles.full_name);
  return new;
end;
$$;

create or replace function public.record_daily_visit()
returns table (streak_count integer, longest_streak integer, last_visit_date date)
set search_path = ''
language plpgsql
security definer
as $$
declare
  today date := (now() at time zone 'utc')::date;
begin
  update public.profiles
  set streak_count = case
        when last_visit_date = today then streak_count
        when last_visit_date = today - 1 then streak_count + 1
        else 1
      end,
      longest_streak = greatest(
        longest_streak,
        case
          when last_visit_date = today then streak_count
          when last_visit_date = today - 1 then streak_count + 1
          else 1
        end
      ),
      last_visit_date = today,
      updated_at = timezone('utc'::text, now())
  where id = auth.uid()
  returning profiles.streak_count, profiles.longest_streak, profiles.last_visit_date
  into streak_count, longest_streak, last_visit_date;

  return next;
end;
$$;

revoke all on function public.record_daily_visit() from public;
grant execute on function public.record_daily_visit() to authenticated;
