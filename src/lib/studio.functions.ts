import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const studioState = createServerFn({ method: "POST" }).handler(async () =>
  (await import("./owner.server")).studioState(),
);
export const signInStudio = createServerFn({ method: "POST" })
  .validator((v: unknown) =>
    z
      .string()
      .regex(/^[a-f0-9]{64}$/)
      .parse(v),
  )
  .handler(async ({ data }) => (await import("./owner.server")).signInStudio(data));
export const signOutStudio = createServerFn({ method: "POST" }).handler(async () =>
  (await import("./owner.server")).signOutStudio(),
);

// Keep the slow password derivation off the CPU-limited Worker. This result
// is a login credential. Send it only over HTTPS and never persist it.
export async function deriveLogin(email: string, password: string, salt: string) {
  const encode = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encode.encode(password), "PBKDF2", false, [
    "deriveBits",
  ]);
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: encode.encode(salt + ":" + email.trim().toLowerCase()),
      iterations: 600000,
      hash: "SHA-256",
    },
    key,
    256,
  );
  return Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, "0")).join("");
}
