import { supabase } from './supabase';

export async function recordDailyVisit() {
  const { data, error } = await supabase.rpc('record_daily_visit');
  if (error) throw error;
  return Array.isArray(data) ? data[0] : data;
}
