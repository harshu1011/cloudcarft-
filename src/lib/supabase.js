import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;

const hasValidUrl = (() => {
  try {
    const candidate = new URL(url);
    return candidate.protocol === 'https:' && !url.includes('your-project');
  } catch {
    return false;
  }
})();

export const isSupabaseConfigured = Boolean(hasValidUrl && publishableKey && !publishableKey.includes('your-publishable-key'));
export const supabase = isSupabaseConfigured
  ? createClient(url, publishableKey, { auth: { persistSession: true, autoRefreshToken: true } })
  : null;
