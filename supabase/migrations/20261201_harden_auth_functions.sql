-- The auth trigger is internal only; do not expose it through the PostgREST API.
revoke all on function public.handle_new_user() from public;

-- This function only updates the caller's own RLS-protected profile, so it does
-- not need SECURITY DEFINER privileges.
create or replace function public.record_daily_visit()
returns table (streak_count integer, longest_streak integer, last_visit_date date)
set search_path = ''
language plpgsql
security invoker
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
