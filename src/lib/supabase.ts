import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

export const supabase = url && publishableKey ? createClient<Database>(url, publishableKey) : null;

export const missingSupabaseMessage =
  "Supabase nije pode?en. Unesite URL projekta i javni klju? u .env.local.";

export function requireSupabase() {
  if (!supabase) throw new Error(missingSupabaseMessage);
  return supabase;
}
