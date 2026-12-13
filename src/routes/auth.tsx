import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Sign In — Rita Yazbeck Jewellery" }, { name: "description", content: "Sign in or create your Rita Yazbeck account to save favourites and follow your orders." }, { property: "og:title", content: "Sign In — Rita Yazbeck Jewellery" }, { property: "og:description", content: "Sign in or create your Rita Yazbeck account to save favourites and follow your orders." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: AuthPage,
});

const field = "w-full border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:border-foreground";

function AuthPage() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMsg("");
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")); const password = String(f.get("password"));
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMsg(error.message); else navigate({ to: "/account" });
    } else {
      const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
      setMsg(error ? error.message : "Check your email to confirm your account.");
    }
    setBusy(false);
  }
  return (
    <div className="mx-auto max-w-md px-6 py-20">
      <p className="eyebrow text-beige-dark text-center">My Account</p>
      <h1 className="text-5xl text-center mt-3">{mode === "in" ? "Welcome back" : "Create account"}</h1>
      <form onSubmit={submit} className="mt-10 space-y-4">
        <input name="email" type="email" required placeholder="Email" className={field} />
        <input name="password" type="password" required minLength={6} placeholder="Password" className={field} />
        {msg && <p className="text-sm text-muted-foreground">{msg}</p>}
        <button disabled={busy} className="w-full bg-foreground text-background py-4 eyebrow hover:bg-beige-dark hover:text-foreground transition-colors disabled:opacity-50">{mode === "in" ? "Sign in" : "Create account"}</button>
      </form>
      <button onClick={() => { setMode(mode === "in" ? "up" : "in"); setMsg(""); }} className="mt-6 w-full text-center text-sm underline">{mode === "in" ? "New to Rita Yazbeck? Create an account" : "Already have an account? Sign in"}</button>
    </div>
  );
}
