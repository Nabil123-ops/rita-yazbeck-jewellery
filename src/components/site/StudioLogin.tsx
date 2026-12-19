import { useState, type FormEvent } from "react";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { deriveLogin, signInStudio } from "@/lib/studio.functions";

export function StudioLogin({ salt, onSuccess }: { salt: string; onSuccess: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    setError("");
    setBusy(true);
    try {
      const proof = await deriveLogin(
        String(data.get("email")),
        String(data.get("password")),
        salt,
      );
      const ok = await signInStudio({ data: proof });
      if (ok) await onSuccess();
      else
        setError(
          "Check your email and password. After several attempts, wait five minutes and retry.",
        );
    } catch {
      setError("Sign-in is unavailable. Check your connection and try again over HTTPS.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="mx-auto my-10 md:my-20 max-w-5xl px-5">
      <div className="grid md:grid-cols-2 border border-foreground/10 bg-ivory">
        <img
          className="w-full h-44 md:h-full md:min-h-[32rem] object-cover"
          src="/editorial/necklaces.webp"
          alt=""
        />
        <form onSubmit={submit} className="grid self-center gap-6 px-6 py-10 md:p-14">
          <div>
            <p className="eyebrow text-beige-dark">Rita Yazbeck Jewellery</p>
            <h1 className="mt-3 text-4xl md:text-5xl">Private studio</h1>
          </div>
          <label className="grid gap-2 text-sm">
            Email
            <input
              required
              name="email"
              type="email"
              autoComplete="username"
              className="border-b border-foreground/40 bg-transparent py-3 text-base"
            />
          </label>
          <label className="grid gap-2 text-sm">
            Password
            <span className="flex items-center border-b border-foreground/40">
              <input
                required
                name="password"
                type={visible ? "text" : "password"}
                autoComplete="current-password"
                className="min-w-0 grow bg-transparent py-3 text-base"
              />
              <button
                type="button"
                aria-label={visible ? "Hide password" : "Show password"}
                onClick={() => setVisible(!visible)}
                className="p-2"
              >
                {visible ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </span>
          </label>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <button type="submit" disabled={busy} className="action disabled:opacity-60">
            {busy ? (
              <>
                <LoaderCircle className="animate-spin" size={16} />
                Signing in…
              </>
            ) : (
              "Sign in"
            )}
          </button>
        </form>
      </div>
    </section>
  );
}
