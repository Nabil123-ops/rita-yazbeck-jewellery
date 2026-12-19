import {
  getCookie,
  setCookie,
  deleteCookie,
  getRequest,
  setResponseHeader,
} from "@tanstack/react-start/server";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { adminRole, bindings, store, type DB } from "./storage.server";

const cookie = "__Host-ry-studio";
const identity = "local:owner";
const ttl = 8 * 60 * 60;
const secure = { secure: true, httpOnly: true, sameSite: "strict", path: "/" } as const;
const digest = (s: string) => createHash("sha256").update(s).digest("hex");

function config() {
  const raw = bindings().RY_OWNER_VERIFIER;
  if (!raw || !/^[0-9a-f]{32}:[0-9a-f]{64}$/.test(raw)) return null;
  return { salt: raw.slice(0, 32), hash: raw.slice(33) };
}
function privateResponse() {
  setResponseHeader("Cache-Control", "private, no-store");
}
export async function ownerSession(db: DB | null) {
  const token = getCookie(cookie);
  const cfg = config();
  if (!db || !cfg || !token || !/^[0-9a-f]{64}$/.test(token)) return false;
  return !!(await db
    .prepare(
      "SELECT 1 FROM ry_sessions s JOIN user_roles r ON r.user_id=s.user_id AND r.role='admin' WHERE s.token_hash=? AND s.user_id=? AND s.expires>unixepoch()",
    )
    .bind(digest(cfg.hash + token), identity)
    .first());
}
export async function studioState() {
  privateResponse();
  const cfg = config();
  if (!cfg) return { salt: null, active: false };
  return { salt: cfg.salt, active: await ownerSession(await store()) };
}

export async function signInStudio(proof: string) {
  privateResponse();
  const req = getRequest();
  const origin = new URL(req.url);
  if (
    req.headers.get("origin") !== origin.origin ||
    (origin.protocol !== "https:" && !["127.0.0.1", "localhost"].includes(origin.hostname))
  )
    return false;
  const db = await store();
  const cfg = config();
  if (!db || !cfg) return false;
  const bucket = digest(req.headers.get("cf-connecting-ip") || "local");
  const tick = Math.floor(Date.now() / 300000);
  // Atomic counters bound failed attempts per address and across the store.
  for (const key of [bucket, "all"]) {
    const count = await db
      .prepare(
        "INSERT INTO ry_attempts(bucket,window_id,attempts) VALUES(?,?,1) ON CONFLICT(bucket) DO UPDATE SET attempts=CASE WHEN window_id=excluded.window_id THEN attempts+1 ELSE 1 END,window_id=excluded.window_id RETURNING attempts",
      )
      .bind(key, tick)
      .first<{ attempts: number }>();
    if (!count || count.attempts > (key === "all" ? 60 : 6)) return false;
  }
  if (
    !timingSafeEqual(Buffer.from(digest(proof), "hex"), Buffer.from(cfg.hash, "hex")) ||
    !(await adminRole(db, identity))
  )
    return false;
  const token = randomBytes(32).toString("hex");
  await db.batch([
    db.prepare("DELETE FROM ry_sessions WHERE expires<=unixepoch()"),
    db.prepare("DELETE FROM ry_attempts WHERE window_id<? OR bucket=?").bind(tick, bucket),
    db
      .prepare("INSERT INTO ry_sessions(token_hash,user_id,expires) VALUES(?,?,unixepoch()+?)")
      .bind(digest(cfg.hash + token), identity, ttl),
  ]);
  setCookie(cookie, token, { ...secure, maxAge: ttl });
  return true;
}
export async function signOutStudio() {
  privateResponse();
  const cfg = config();
  const token = getCookie(cookie);
  if (cfg && token) {
    const db = await store();
    await db
      ?.prepare("DELETE FROM ry_sessions WHERE token_hash=?")
      .bind(digest(cfg.hash + token))
      .run();
  }
  deleteCookie(cookie, secure);
}
