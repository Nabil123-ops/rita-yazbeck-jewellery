import { useI18n } from "@/lib/i18n";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign In — Rita Yazbeck Jewellery" },
      {
        name: "description",
        content:
          "Sign in or create your Rita Yazbeck account to save favourites and follow your orders.",
      },
      { property: "og:title", content: "Sign In — Rita Yazbeck Jewellery" },
      {
        property: "og:description",
        content:
          "Sign in or create your Rita Yazbeck account to save favourites and follow your orders.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

const field =
  "w-full border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:border-foreground";

function AuthPage() {
  const { t } = useI18n();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email"));
    const password = String(f.get("password"));
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMsg(error.message);
      else navigate({ to: "/account" });
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: window.location.origin },
      });
      setMsg(error ? error.message : t("checkEmail"));
    }
    setBusy(false);
  }
  return (
    <section className="feature member-feature">
      <img src="/editorial/gold.webp" alt="" className="object-[78%_center]" />
      <div>
        <p className="eyebrow text-beige-dark">{t("account")}</p>
        <h1 className="mt-4">{mode === "in" ? t("welcome") : t("create")}</h1>
        <form onSubmit={submit} className="grid gap-5 mt-8 text-sm">
          <label>
            {t("email")}
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              className={field + " mt-2"}
            />
          </label>
          <label>
            {t("password")}
            <input
              name="password"
              type="password"
              required
              minLength={6}
              autoComplete={mode === "in" ? "current-password" : "new-password"}
              className={field + " mt-2"}
            />
          </label>
          {msg && (
            <p role="status" className="text-muted-foreground">
              {msg}
            </p>
          )}
          <button disabled={busy} className="action disabled:opacity-50">
            {busy ? t("loading") : mode === "in" ? t("signIn") : t("create")}
          </button>
        </form>
        <button
          onClick={() => {
            setMode(mode === "in" ? "up" : "in");
            setMsg("");
          }}
          className="mt-6 text-link"
        >
          {mode === "in" ? t("create") : t("signIn")}
        </button>
      </div>
    </section>
  );
}
