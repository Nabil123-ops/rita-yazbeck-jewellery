import { createMiddleware } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

// Workers may have only Vite's public project settings on their first deployment.
// Verify the live account on each authenticated request, including after cutover.
export const requireShopAuth = createMiddleware({ type: "function" }).server(async ({ next }) => {
  const header = getRequest().headers.get("authorization");
  const token = header?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) throw new Error("Sign in to continue.");
  const url = process.env["SUPABASE_URL"] || import.meta.env["VITE_SUPABASE_URL"];
  const key =
    process.env["SUPABASE_PUBLISHABLE_KEY"] || import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Shop authentication is unavailable.");
  const supabase = createClient<Database>(url, key, {
    global: { headers: { Authorization: "Bearer " + token } },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user?.id) throw new Error("Please sign in again.");
  return next({ context: { supabase, userId: data.user.id, joined: data.user.created_at } });
});
