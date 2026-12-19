import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import schema from "../../cloudflare/schema.sql?raw";
import { categories } from "./catalog";
import { illustrationFor } from "./product-images";
import {
  adminRole,
  sourceProject,
  mode,
  requireBindings,
  type Bindings,
  type DB,
  type Param,
} from "./storage.server";
import { imageKey, imageLimit, saveImage } from "./media.server";

const tables = {
  categories: ["id", "label", "blurb", "image", "subs", "position"],
  products: [
    "slug",
    "name",
    "price",
    "category",
    "subcategory",
    "material",
    "image_url",
    "description",
    "is_new",
    "active",
    "created_at",
  ],
  user_roles: ["id", "user_id", "role"],
  wishlists: ["user_id", "product_slug", "created_at"],
  site_settings: ["key", "value"],
  orders: [
    "id",
    "user_id",
    "name",
    "phone",
    "city",
    "address",
    "notes",
    "items",
    "total",
    "payment",
    "status",
    "created_at",
  ],
} as const;
type Table = keyof typeof tables;
type Row = Record<string, Param>;
const steps = Object.keys(tables) as Table[];
const origin = "https://ritayazbeckjewellery.com";
type Marker = { state: string; source: string };

async function copyImage(env: Bindings, path: string, verify: boolean, slug?: string) {
  if (!path) return "";
  if (path.startsWith(origin + "/")) path = path.slice(origin.length);
  // Never fetch arbitrary admin-entered URLs from the Worker.
  if (
    !/^\/(products|editorial|__l5e\/assets-v1)\/[a-zA-Z0-9_./-]+$/.test(path) ||
    path.includes("..")
  )
    throw new Error("Replace external image links before importing.");
  const preview = slug ? illustrationFor(slug, path) : undefined;
  for (const url of [path, preview]) {
    if (!url) continue;
    const req = new Request(origin + url, { redirect: "manual" });
    const response = env.ASSETS ? await env.ASSETS.fetch(req) : await fetch(req);
    if (response.status === 404 || response.headers.get("content-type")?.startsWith("text/html"))
      continue;
    if (!response.ok || Number(response.headers.get("content-length")) > imageLimit)
      throw new Error("Unable to read a catalogue photo.");
    const bytes = await response.arrayBuffer();

    const bucket = requireBindings(env).images;
    const location = verify
      ? "/media/" + (await imageKey(bytes, url === preview))
      : await saveImage(bucket, bytes, url === preview);
    const stored = await bucket.get(location.slice(7));
    if (!stored) throw new Error("Missing R2 object.");
    const check = await stored.arrayBuffer();
    if (
      check.byteLength !== bytes.byteLength ||
      (await imageKey(check, url === preview)) !== location.slice(7)
    )
      throw new Error("R2 verification failed.");
    return location;
  }
  throw new Error("Missing catalogue image. Import stopped.");
}

async function sourcePage(
  source: SupabaseClient<Database>,
  table: Table,
  offset: number,
  size: number,
  publicOnly = false,
) {
  if (table === "categories")
    return {
      rows: categories.map((c, position) => ({ ...c, position })),
      count: categories.length,
    };
  let query = source.from(table).select("*", { count: "exact" }).order(tables[table][0]);
  if (publicOnly && table === "products") query = query.filter("active", "eq", true);
  if (table === "wishlists") query = query.order("product_slug");
  const result = await query.range(offset, offset + size - 1);
  if (result.error || result.count === null || !result.data)
    throw new Error("Could not read " + table + " from the source.");
  return { rows: result.data, count: result.count };
}

async function normalize(
  env: Bindings,
  table: Table,
  record: Record<string, unknown>,
  verify: boolean,
) {
  const row: Row = {};
  for (const column of tables[table]) {
    const value = record[column];
    if (value === undefined) throw new Error("Unexpected schema in " + table);
    if (column === "subs" || column === "items") row[column] = JSON.stringify(value);
    else if (typeof value === "boolean") row[column] = Number(value);
    else if (column === "image_url")
      row[column] = await copyImage(env, String(value), verify, String(record["slug"]));
    else if (column === "image") row[column] = await copyImage(env, String(value), verify);
    else if (value === null || typeof value === "string" || typeof value === "number")
      row[column] = value;
    else throw new Error("Unsupported value in " + table);
  }
  return row;
}

async function countRows(db: DB, table: Table) {
  return (await db.prepare("SELECT COUNT(*) AS n FROM " + table).first<{ n: number }>())!.n;
}
async function copyPage(db: DB, table: Table, rows: Row[], verify: boolean) {
  if (!rows.length) return;
  // Identifiers are fixed by the schema above. Conflicts must match byte-for-byte.
  const columns = tables[table];
  const insert =
    "INSERT INTO " +
    table +
    "(" +
    columns.join(",") +
    ") VALUES(" +
    columns.map(() => "?").join(",") +
    ") ON CONFLICT DO NOTHING";
  if (!verify)
    await db.batch(rows.map((row) => db.prepare(insert).bind(...columns.map((c) => row[c]!))));
  const ids = table === "wishlists" ? ["user_id", "product_slug"] : [columns[0]];
  const where = rows.map(() => "(" + ids.map((c) => c + "=?").join(" AND ") + ")").join(" OR ");
  const actual = await db
    .prepare("SELECT * FROM " + table + " WHERE " + where)
    .bind(...rows.flatMap((r) => ids.map((c) => r[c]!)))
    .all<Row>();
  if (
    rows.some((row) => !actual.results.some((saved) => columns.every((c) => saved[c] === row[c])))
  )
    throw new Error(
      "Source and destination differ in " + table + ". No existing row was replaced.",
    );
}

export async function migrate(env: Bindings, source: SupabaseClient<Database>, adminId: string) {
  if (mode(env) !== "migrate") throw new Error("Migration disabled.");
  const { db } = requireBindings(env);
  const project = sourceProject();
  if (!process.env["SUPABASE_SERVICE_ROLE_KEY"] || !process.env["SUPABASE_URL"])
    throw new Error("Configure the server-side source credentials first.");
  return transfer(env, source, db, project, adminId);
}

// Only the operator can select this runtime mode. Public traffic can advance
// a fixed page of the original public catalogue, never supply data or URLs.
export async function publicReady(env: Bindings, prepareCatalogue: boolean) {
  const { db } = requireBindings(env);
  const project = sourceProject();
  const marker = await db
    .prepare("SELECT state,source FROM ry_import WHERE id=1")
    .first<Marker>()
    .catch((e: unknown) => {
      if (e instanceof Error && e.message.includes("no such table: ry_import")) return null;
      throw e;
    });
  if (marker && marker.source !== project) throw new Error("Incorrect shop database.");
  if (marker?.state === "public-ready") return true;
  if (!prepareCatalogue) return false;
  const { supabase } = await import("@/integrations/supabase/client");
  try {
    return (await transfer(env, supabase, db, project, null)).done;
  } catch (error) {
    console.error(
      "Catalogue initialization paused",
      error instanceof Error ? error.message : "unknown",
    );
    return false;
  }
}

async function transfer(
  env: Bindings,
  source: SupabaseClient<Database>,
  db: DB,
  project: string,
  adminId: string | null,
) {
  const partial = adminId === null;
  const plan: Table[] = partial ? ["categories", "products", "site_settings"] : steps;
  const prefix = partial ? "public/" : "";
  const initial = prefix + "0/0";
  const finished = partial ? "public-ready" : "verified";
  if (
    !(await db
      .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='ry_import'")
      .first())
  ) {
    const sql = schema
      .replace(/^--.*$/gm, "")
      .split(";")
      .map((s) => s.trim())
      .filter(Boolean);
    await db.batch(sql.map((s) => db.prepare(s)));
  }
  let marker = await db.prepare("SELECT state,source FROM ry_import WHERE id=1").first<Marker>();
  if (!marker) {
    for (const table of steps)
      if (await countRows(db, table)) throw new Error("Use an empty, dedicated D1 database.");
    await db.batch([
      db.prepare("INSERT INTO ry_import(id,state,source) VALUES(1,?,?)").bind(initial, project),
      db.prepare("INSERT INTO ry_backfill(scope,done) VALUES('cutover',1)"),
    ]);
    marker = { state: initial, source: project };
  }
  if (marker.source !== project) throw new Error("This database belongs to another project.");
  if (marker.state === finished)
    return { done: true, progress: "Verified. Switch RY_STORE to d1." };
  if (!marker.state.startsWith(prefix) || !/^\d+\/\d+$/.test(marker.state.slice(prefix.length)))
    throw new Error("Incompatible migration.");
  const [stage = 0, offset = 0] = marker.state.slice(prefix.length).split("/").map(Number);
  // Read the entire source again after copying. Never repair changed rows or images
  // silently while verifying a resumed import.
  const verify = stage >= plan.length;
  const table = plan[verify ? stage - plan.length : stage];
  if (!table) throw new Error("Invalid migration progress.");
  const size = table === "products" ? 4 : 15;
  const { rows, count } = await sourcePage(source, table, offset, size, partial);
  const normalized: Row[] = [];
  for (const record of rows) normalized.push(await normalize(env, table, record, verify));
  await copyPage(db, table, normalized, verify);
  const copied = offset + rows.length;
  if (!rows.length && copied < count) throw new Error("Incomplete source page.");
  if (copied >= count && (await countRows(db, table)) !== count)
    throw new Error("Count mismatch for " + table);
  const done = copied >= count && stage === 2 * plan.length - 1;
  if (done) {
    if (adminId !== null && !(await adminRole(db, adminId)))
      throw new Error("Admin access could not be verified.");
    for (const name of plan) {
      const current = await sourcePage(source, name, 0, 1, partial);
      if (current.count !== (await countRows(db, name)))
        throw new Error("Data changed during transfer. Keep the original store active.");
    }
  }
  const next = done
    ? finished
    : prefix + (copied < count ? stage + "/" + copied : stage + 1 + "/0");
  const updated = await db
    .prepare("UPDATE ry_import SET state=? WHERE id=1 AND state=?")
    .bind(next, marker.state)
    .run();
  if (!updated.meta.changes && partial)
    return { done: false, progress: "Another request advanced the import." };
  if (!updated.meta.changes) throw new Error("Import already running in another tab.");
  return {
    done,
    progress:
      (verify ? "Checking " : "Copying ") +
      table +
      " · " +
      copied +
      " / " +
      count +
      (done ? " · Verified. Switch RY_STORE to d1." : ""),
  };
}

// The original database only lets users see their own roles and favourites.
// Never elevate a new signup through the old first-registration trigger.
type Account = { supabase: SupabaseClient<Database>; userId: string; joined: string };
export async function importRole(db: DB, account: Account) {
  const scope = "role/" + account.userId;
  if (await db.prepare("SELECT 1 FROM ry_backfill WHERE scope=? AND done=1").bind(scope).first())
    return;
  const start = await db
    .prepare("SELECT started FROM ry_backfill WHERE scope='cutover'")
    .first<{ started: string }>();
  if (!start) throw new Error("Missing shop start time.");
  const previous = Date.parse(account.joined) < Date.parse(start.started.replace(" ", "T") + "Z");
  const { data, error } = await account.supabase
    .from("user_roles")
    .select("*")
    .eq("user_id", account.userId);
  if (error) throw new Error("Could not verify shop roles.");
  const roles = data.filter(
    (row) =>
      row.user_id === account.userId && (row.role === "user" || (previous && row.role === "admin")),
  );
  await db.batch([
    ...roles.map((r) =>
      db
        .prepare(
          "INSERT INTO user_roles(id,user_id,role) SELECT ?,?,? WHERE NOT EXISTS(SELECT 1 FROM ry_backfill WHERE scope=?) ON CONFLICT(user_id,role) DO NOTHING",
        )
        .bind(r.id, r.user_id, r.role, scope),
    ),
    db.prepare("INSERT OR IGNORE INTO ry_backfill(scope,done) VALUES(?,1)").bind(scope),
  ]);
}

export type HistoryPart = "orders" | "products" | "personal" | "wishlists";
export async function importHistory(env: Bindings, account: Account, part: HistoryPart) {
  if (mode(env) !== "progressive") return true;
  const { db } = requireBindings(env);
  const owner = part === "orders" || part === "products";
  if (owner && !(await adminRole(db, account.userId))) throw new Error("Owner access required.");
  const scope = owner ? part : part + "/" + account.userId;
  const cursor = await db
    .prepare("SELECT position,done FROM ry_backfill WHERE scope=?")
    .bind(scope)
    .first<{ position: number; done: number }>();
  if (cursor?.done) return true;
  const offset = cursor?.position ?? 0;
  const table = part === "personal" ? "orders" : part;
  const size = part === "products" ? 3 : 18;
  let query = account.supabase
    .from(table)
    .select("*", { count: "exact" })
    .order(part === "products" ? "slug" : part === "wishlists" ? "product_slug" : "id");
  if (!owner) query = query.filter("user_id", "eq", account.userId);
  if (part === "products") query = query.filter("active", "eq", false);
  const { data, error, count } = await query.range(offset, offset + size - 1);
  if (error || count === null || !data || (!data.length && offset < count))
    throw new Error("Could not read previous shop records.");
  const writes = [];
  for (const record of data) {
    if (!owner && (!("user_id" in record) || record.user_id !== account.userId))
      throw new Error("Unexpected account.");
    if (part === "products" && (!("active" in record) || record.active !== false))
      throw new Error("Unexpected product.");
    const row = await normalize(env, table, record, false);
    const cols = tables[table];
    // Retried pages never overwrite a D1 order update, resurrect a removed
    // favourite or restore a deleted product. The page and cursor commit together.
    const exists = table === "wishlists" ? " AND EXISTS(SELECT 1 FROM products WHERE slug=?)" : "";
    const insert =
      "INSERT INTO " +
      table +
      "(" +
      cols.join(",") +
      ") SELECT " +
      cols.map(() => "?").join(",") +
      " WHERE NOT EXISTS(SELECT 1 FROM ry_backfill WHERE scope=? AND (done=1 OR position>?))" +
      exists +
      " ON CONFLICT DO NOTHING";
    writes.push(
      db
        .prepare(insert)
        .bind(
          ...cols.map((c) => row[c]!),
          scope,
          offset,
          ...(exists ? [row["product_slug"]!] : []),
        ),
    );
  }
  const next = offset + data.length;
  writes.push(
    db
      .prepare(
        "INSERT INTO ry_backfill(scope,position,done) VALUES(?,?,?) ON CONFLICT(scope) DO UPDATE SET position=excluded.position,done=excluded.done WHERE position=? AND done=0",
      )
      .bind(scope, next, Number(next >= count), offset),
  );
  await db.batch(writes);
  return next >= count;
}
