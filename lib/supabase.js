import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Client côté navigateur (null tant que Supabase n'est pas configuré)
export const supabase = url && anon ? createClient(url, anon) : null;

// Client serveur avec tous les droits : uniquement dans les routes /api
export function admin() {
  if (!url || !process.env.SUPABASE_SERVICE_ROLE_KEY) return null;
  return createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
}
