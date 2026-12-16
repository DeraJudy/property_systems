import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/types/database";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/env";

// The browser's Supabase client, typed with the database's tables.
export const supabase = createBrowserClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY);
