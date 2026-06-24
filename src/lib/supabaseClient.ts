import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  console.error(
    "[supabase] VITE_SUPABASE_URL and/or VITE_SUPABASE_ANON_KEY are missing. " +
      "Create a .env file at the project root with these values, then restart the dev server.",
  );
}

export const supabase = createClient(url ?? "", anonKey ?? "");
