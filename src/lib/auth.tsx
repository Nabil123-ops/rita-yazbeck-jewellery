import { myRole } from "./store.functions";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

type Ctx = { user: User | null; isAdmin: boolean; ready: boolean };
const AuthCtx = createContext<Ctx>({ user: null, isAdmin: false, ready: false });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Ctx>({ user: null, isAdmin: false, ready: false });
  useEffect(() => {
    let version = 0;
    const load = async (user: User | null) => {
      const current = ++version;
      let isAdmin = false;
      if (user) {
        isAdmin = await myRole().catch(() => false);
      }
      if (current !== version) return;
      setState({ user, isAdmin, ready: true });
    };
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setTimeout(() => load(s?.user ?? null), 0);
    });
    supabase.auth.getUser().then(({ data }) => load(data.user));
    return () => sub.subscription.unsubscribe();
  }, []);
  return <AuthCtx.Provider value={state}>{children}</AuthCtx.Provider>;
}
export const useAuth = () => useContext(AuthCtx);
