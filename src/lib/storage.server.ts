import { createHash } from "node:crypto";
import { getRequest } from "@tanstack/react-start/server";
import type { Database } from "@/integrations/supabase/types";
import type { Product, ShopCategory } from "./catalog";

export type Order = Database["public"]["Tables"]["orders"]["Row"];
export type Param = string | number | null;
export interface Statement {
  bind(...values: Param[]): Statement;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<{ meta: { changes: number } }>;
}
export interface DB {
  prepare(sql: string): Statement;
  batch(statements: Statement[]): Promise<unknown[]>;
}
export interface Images {
  put(
    key: string,
    body: ArrayBuffer,
    options: { httpMetadata: { contentType: string } },
  ): Promise<unknown>;
  get(key: string): Promise<{ body: ReadableStream; arrayBuffer(): Promise<ArrayBuffer> } | null>;
}
export type Bindings = {
  RY_DB?: DB;
  RY_IMAGES?: Images;
  RY_STORE?: string;
  RY_OWNER_VERIFIER?: string;
  ASSETS?: { fetch(request: Request): Promise<Response> };
};
export function bindings(request = getRequest()): Bindings {
  // Nitro attaches bindings to the incoming request, including during SSR.
  return (
    (request as Request & { runtime?: { cloudflare?: { env?: Bindings } } }).runtime?.cloudflare
      ?.env ?? {}
  );
}
export function mode(env = bindings()) {
  const value = env.RY_STORE ?? process.env["RY_STORE"] ?? "lovable";
  if (value !== "lovable" && value !== "migrate" && value !== "d1" && value !== "progressive")
    throw new Error("Invalid store configuration");
  return value;
}
export function requireBindings(env = bindings()) {
  const { RY_DB: db, RY_IMAGES: images } = env;
  if (!db || !images) throw new Error("Bind RY_DB and RY_IMAGES to this Worker.");
  return { db, images };
}
export function sourceProject() {
  const project = import.meta.env["VITE_SUPABASE_URL"] || process.env["SUPABASE_URL"];
  if (!project) throw new Error("Missing source project.");
  return project;
}
export async function store(write = false, env = bindings(), prepareCatalogue = false) {
  const selected = mode(env);
  if (selected === "lovable") return null;
  if (selected === "migrate") {
    if (write) throw new Error("The shop is transferring data. Please try again shortly.");
    return null;
  }
  const { db } = requireBindings(env);
  if (selected === "progressive") {
    const { publicReady } = await import("./migrate.server");
    if (await publicReady(env, prepareCatalogue)) return db;
    if (write) throw new Error("The catalogue is being prepared. Please retry shortly.");
    return null;
  }
  const ready = await db
    .prepare("SELECT state,source FROM ry_import WHERE id=1")
    .first<{ state: string; source: string }>();
  if (ready?.state !== "verified" || ready.source !== sourceProject())
    throw new Error("The D1 import has not been verified.");
  return db;
}

export async function adminRole(db: DB, userId: string) {
  return !!(await db
    .prepare("SELECT 1 FROM user_roles WHERE user_id=? AND role='admin'")
    .bind(userId)
    .first());
}
export async function readProducts(db: DB, admin = false) {
  const { results } = await db
    .prepare(
      "SELECT * FROM products " +
        (admin ? "" : "WHERE active=1 ") +
        "ORDER BY created_at DESC,slug",
    )
    .all<Product>();
  return results.map((p) => ({ ...p, active: !!p.active, is_new: !!p.is_new }));
}
export async function readCategories(db: DB): Promise<ShopCategory[]> {
  const { results } = await db
    .prepare("SELECT id,label,image,blurb,subs FROM categories ORDER BY position,id")
    .all<Omit<ShopCategory, "subs"> & { subs: string }>();
  return results.map((c) => ({ ...c, subs: JSON.parse(c.subs) as string[] }));
}
export async function readOrders(db: DB, userId: string | null, offset: number) {
  const statement =
    userId === null
      ? db
          .prepare("SELECT * FROM orders ORDER BY created_at DESC,id DESC LIMIT 50 OFFSET ?")
          .bind(offset)
      : db
          .prepare(
            "SELECT * FROM orders WHERE user_id=? ORDER BY created_at DESC,id DESC LIMIT 50 OFFSET ?",
          )
          .bind(userId, offset);
  const { results } = await statement.all<Omit<Order, "items"> & { items: string }>();
  return results.map((o) => ({ ...o, items: JSON.parse(o.items) as Order["items"] }));
}
export async function writeProduct(db: DB, p: Product, create: boolean) {
  const values = [
    p.name,
    p.price,
    p.category,
    p.subcategory,
    p.material,
    p.image_url,
    p.description,
    +p.is_new,
    +p.active,
    p.slug,
  ];
  const stmt = create
    ? db
        .prepare(
          "INSERT INTO products(name,price,category,subcategory,material,image_url,description,is_new,active,slug,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)",
        )
        .bind(...values, new Date().toISOString())
    : db
        .prepare(
          "UPDATE products SET name=?,price=?,category=?,subcategory=?,material=?,image_url=?,description=?,is_new=?,active=? WHERE slug=?",
        )
        .bind(...values);
  await requireChange(stmt);
}
export async function requireChange(stmt: Statement) {
  if (!(await stmt.run()).meta.changes) throw new Error("Record not found. Refresh and try again.");
}

export async function checkoutD1(
  db: DB,
  data: import("./checkout").OrderInput,
  userId: string | null,
) {
  // The same checkout retry has one primary key, including concurrent submissions.
  const id =
    "RY-" +
    (data.requestId
      ? createHash("sha256")
          .update(JSON.stringify([userId, data]))
          .digest("hex")
          .slice(0, 32)
      : crypto.randomUUID().replaceAll("-", "")
    ).toUpperCase();
  const existing = async () =>
    db
      .prepare("SELECT id,total,payment FROM orders WHERE id=? AND user_id IS ?")
      .bind(id, userId)
      .first<{ id: string; total: number; payment: typeof data.payment }>();
  if (data.requestId) {
    const prior = await existing();
    if (prior) return prior;
  }
  const unique = [...new Set(data.lines.map((l) => l.slug))];
  if (unique.length !== data.lines.length) throw new Error("A piece appears twice in your bag.");
  const { results } = await db
    .prepare(
      "SELECT slug,name,price FROM products WHERE active=1 AND slug IN (" +
        unique.map(() => "?").join(",") +
        ")",
    )
    .bind(...unique)
    .all<Pick<Product, "name" | "slug" | "price">>();
  const items = data.lines.map(({ slug, qty }) => {
    const p = results.find((row) => row.slug === slug);
    if (!p) throw new Error("One of the pieces in your bag is no longer available.");
    return { ...p, qty };
  });
  const total = items.reduce((sum, p) => sum + Math.round(p.price * 100) * p.qty, 0) / 100;

  // Reject a concurrent price or availability change before writing the order.
  const guards = items.map(() => "(slug=? AND price=?)").join(" OR ");
  const stmt =
    db.prepare(`INSERT INTO orders(id,user_id,name,phone,city,address,notes,items,total,payment,status,created_at)
 SELECT ?,?,?,?,?,?,?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM products WHERE active=1 AND (${guards}))=? ON CONFLICT(id) DO NOTHING`);
  const result = await stmt
    .bind(
      id,
      userId,
      data.name,
      data.contact.value,
      data.city,
      data.address,
      data.notes ?? "",
      JSON.stringify(items),
      total,
      data.payment,
      data.payment === "whish_money" ? "awaiting payment" : "new",
      new Date().toISOString(),
      ...items.flatMap((i) => [i.slug, i.price]),
      items.length,
    )
    .run();
  if (!result.meta.changes) {
    const prior = await existing();
    if (prior) return prior;
    throw new Error("The collection changed. Refresh your bag and try again.");
  }
  return { id, total, payment: data.payment };
}
