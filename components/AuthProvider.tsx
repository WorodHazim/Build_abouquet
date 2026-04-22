"use client";

import { useEffect } from "react";
import { assertSupabaseClient, hasSupabaseEnv } from "@/lib/supabaseClient";
import { useUserStore } from "@/store/userStore";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const setUser = useUserStore((s) => s.setUser);
  const setLoading = useUserStore((s) => s.setLoading);

  useEffect(() => {
    if (!hasSupabaseEnv) {
      setUser(null);
      setLoading(false);
      return;
    }

    const supabase = assertSupabaseClient();
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [setLoading, setUser]);

  return <>{children}</>;
}

