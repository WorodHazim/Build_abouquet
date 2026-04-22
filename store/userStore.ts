"use client";

import { create } from "zustand";
import type { User } from "@supabase/supabase-js";

type UserState = {
  user: User | null;
  isLoading: boolean;
  isAdmin: boolean;
  setUser: (user: User | null) => void;
  setLoading: (value: boolean) => void;
};

function userIsAdmin(user: User | null): boolean {
  if (!user?.email) return false;
  const admins = (process.env.NEXT_PUBLIC_ADMIN_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return admins.includes(user.email.toLowerCase());
}

export const useUserStore = create<UserState>((set) => ({
  user: null,
  isLoading: true,
  isAdmin: false,
  setUser: (user) => set({ user, isAdmin: userIsAdmin(user) }),
  setLoading: (value) => set({ isLoading: value }),
}));

