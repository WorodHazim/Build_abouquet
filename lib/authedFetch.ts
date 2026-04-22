import { assertSupabaseClient, hasSupabaseEnv } from "@/lib/supabaseClient";

export async function authedFetch(input: RequestInfo | URL, init?: RequestInit) {
  if (!hasSupabaseEnv) {
    throw new Error("Supabase is not configured.");
  }
  const supabase = assertSupabaseClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const token = session?.access_token;
  if (!token) throw new Error("Not authenticated.");

  const headers = new Headers(init?.headers);
  headers.set("authorization", `Bearer ${token}`);
  headers.set("content-type", "application/json");

  return fetch(input, { ...init, headers });
}

