import { createMiddleware, createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireShopAuth } from "./shop-auth";
import type { Database } from "@/integrations/supabase/types";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { DB } from "./storage.server";

type UserContext = { supabase: SupabaseClient<Database>; userId: string; joined: string };
async function hasAdminRole(context: UserContext, db: DB | null) {
  if (db) {
    const { mode, adminRole } = await import("./storage.server");
    if (mode() === "progressive") await (await import("./migrate.server")).importRole(db, context);
    return adminRole(db, context.userId);
  }
  const { data, error } = await context.supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", context.userId)
    .eq("role", "admin");
  if (error) throw new Error("Could not verify account permissions.");
  return !!data.length;
}
const backfill = createServerFn({ method: "POST" })
  .middleware([requireShopAuth])
  .validator((v: unknown) => z.enum(["orders", "products", "personal", "wishlists"]).parse(v))
  .handler(async ({ context, data }) => {
    const { mode, store, bindings } = await import("./storage.server");
    if (mode() !== "progressive") return true;
    const db = await store();
    if (!db) return true;
    if ((data === "orders" || data === "products") && !(await hasAdminRole(context, db)))
      throw new Error("Owner access required.");
    return (await import("./migrate.server")).importHistory(bindings(), context, data);
  });

export async function loadHistory(data: import("./migrate.server").HistoryPart) {
  while (!(await backfill({ data }))) {
    // Fetch the next authenticated page in a separate Worker request.
  }
}

const owner = createMiddleware({ type: "function" }).server(async ({ next }) => {
  const { store } = await import("./storage.server");
  const db = await store();
  const direct = db && (await (await import("./owner.server")).ownerSession(db));
  const account = direct ? null : await (await import("./shop-account.server")).shopAccount();
  if (account && !(await hasAdminRole(account, db))) throw new Error("Shop owner access required.");
  return next({
    context: { db, userId: account?.userId ?? "local:owner", supabase: account?.supabase ?? null },
  });
});

export const myRole = createServerFn({ method: "POST" })
  .middleware([requireShopAuth])
  .handler(async ({ context }) => {
    const { store } = await import("./storage.server");
    return hasAdminRole(context, await store());
  });

export const catalogProducts = createServerFn({ method: "GET" }).handler(async () => {
  const { store, readProducts } = await import("./storage.server");
  const db = await store();
  if (db) return readProducts(db);
  const { supabase } = await import("@/integrations/supabase/client");
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("active", true)
    .order("created_at", { ascending: false });
  if (error) throw new Error("The collection is temporarily unavailable.");
  return data.filter((p) => p.active).map((p) => ({ ...p, price: Number(p.price) }));
});
export const shopInfo = createServerFn({ method: "GET" }).handler(async () => {
  const { store, readCategories, bindings } = await import("./storage.server");
  const db = await store(false, bindings(), true);
  if (db) {
    const [categories, bar] = await Promise.all([
      readCategories(db),
      db
        .prepare("SELECT value FROM site_settings WHERE key='announcement'")
        .first<{ value: string }>(),
    ]);
    return { categories, announcement: bar?.value ?? "" };
  }
  const { supabase } = await import("@/integrations/supabase/client");
  const { data, error } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "announcement")
    .maybeSingle();
  if (error) throw new Error("Could not load shop settings.");
  return { categories: null, announcement: data?.value ?? "" };
});

export const wishlistItems = createServerFn({ method: "POST" })
  .middleware([requireShopAuth])
  .handler(async ({ context }) => {
    const { store } = await import("./storage.server");
    const db = await store();
    if (db)
      return (
        await db
          .prepare("SELECT product_slug FROM wishlists WHERE user_id=?")
          .bind(context.userId)
          .all<{ product_slug: string }>()
      ).results.map((x) => x.product_slug);
    const { data, error } = await context.supabase
      .from("wishlists")
      .select("product_slug")
      .eq("user_id", context.userId);
    if (error) throw new Error("Could not load your wishlist.");
    return data.map((x) => x.product_slug);
  });
const slug = z.string().min(1).max(100);
export const saveWishlist = createServerFn({ method: "POST" })
  .middleware([requireShopAuth])
  .validator((v: unknown) => z.object({ slug, save: z.boolean() }).parse(v))
  .handler(async ({ data, context }) => {
    const { store } = await import("./storage.server");
    const db = await store(true);
    const uid = context.userId;
    if (db) {
      if (data.save)
        await db
          .prepare(
            "INSERT OR IGNORE INTO wishlists(user_id,product_slug,created_at) SELECT ?,slug,? FROM products WHERE slug=? AND active=1",
          )
          .bind(uid, new Date().toISOString(), data.slug)
          .run();
      else
        await db
          .prepare("DELETE FROM wishlists WHERE user_id=? AND product_slug=?")
          .bind(uid, data.slug)
          .run();
      return;
    }
    const table = context.supabase.from("wishlists");
    const { error } = data.save
      ? await table.insert({ user_id: uid, product_slug: data.slug })
      : await table.delete().eq("user_id", uid).eq("product_slug", data.slug);
    if (error) throw new Error("Could not save your wishlist.");
  });

const page = (v: unknown) => z.number().int().nonnegative().parse(v);
export const accountOrders = createServerFn({ method: "POST" })
  .middleware([requireShopAuth])
  .validator(page)
  .handler(async ({ context, data: offset }) => {
    const { store, readOrders } = await import("./storage.server");
    const db = await store();
    if (db)
      return (await readOrders(db, context.userId, offset)).map(
        ({ id, total, payment, status, created_at }) => ({
          id,
          total,
          payment,
          status,
          created_at,
        }),
      );
    const { data, error } = await context.supabase
      .from("orders")
      .select("id,total,payment,status,created_at")
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(offset, offset + 49);
    if (error) throw new Error("Could not load your orders.");
    return data;
  });
export const adminOrders = createServerFn({ method: "POST" })
  .middleware([owner])
  .validator(page)
  .handler(async ({ context, data: offset }) => {
    if (context.db) return (await import("./storage.server")).readOrders(context.db, null, offset);
    if (!context.supabase) throw new Error("No shop data source.");
    const { data, error } = await context.supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(offset, offset + 49);
    if (error) throw new Error("Could not load orders.");
    return data;
  });

export const statuses = [
  "new",
  "awaiting payment",
  "confirmed",
  "out for delivery",
  "delivered",
  "cancelled",
] as const;
const photo = z
  .string()
  .max(2048)
  .refine(
    (s) => !s || /^\/(?![/\\])/.test(s) || /^https:\/\//i.test(s),
    "Use an HTTPS link or uploaded image.",
  );
const product = z.object({
  slug,
  name: z.string().trim().min(1).max(240),
  category: slug,
  subcategory: z.string().max(200),
  description: z.string().max(10000),
  image_url: photo,
  material: z.string().max(300),
  price: z.number().nonnegative().max(1000000000),
  is_new: z.boolean(),
  active: z.boolean(),
});
const mutation = z.discriminatedUnion("action", [
  z.object({ action: z.literal("status"), id: slug, status: z.enum(statuses) }),
  z.object({ action: z.literal("save"), create: z.boolean(), product }),
  z.object({ action: z.literal("remove"), slug }),
  z.object({ action: z.literal("announcement"), value: z.string().max(500) }),
  z.object({
    action: z.literal("category"),
    category: z.object({
      id: z.string().regex(/^[a-z0-9-]{1,60}$/),
      label: z.string().trim().min(1).max(100),
      blurb: z.string().max(500),
      image: photo,
      subs: z.array(z.string().trim().min(1).max(200)).max(150),
    }),
  }),
]);
export const adminProducts = createServerFn({ method: "POST" })
  .middleware([owner])
  .handler(async ({ context }) => {
    if (context.db) return (await import("./storage.server")).readProducts(context.db, true);
    if (!context.supabase) throw new Error("No shop data source.");
    const { data, error } = await context.supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error("Could not load products.");
    return data.map((p) => ({ ...p, price: Number(p.price) }));
  });
export type ShopChange = z.input<typeof mutation>;
export const editShop = createServerFn({ method: "POST" })
  .middleware([owner])
  .validator((input: unknown) => mutation.parse(input))
  .handler(async ({ data, context }) => {
    const { mode, requireChange, writeProduct } = await import("./storage.server");
    if (mode() === "migrate" || (mode() === "progressive" && !context.db))
      throw new Error("Changes paused during import.");
    const { db, supabase } = context;
    if (db) {
      switch (data.action) {
        case "status":
          return requireChange(
            db.prepare("UPDATE orders SET status=? WHERE id=?").bind(data.status, data.id),
          );
        case "save":
          return writeProduct(db, data.product, data.create);
        case "remove":
          return requireChange(db.prepare("DELETE FROM products WHERE slug=?").bind(data.slug));
        case "announcement":
          return requireChange(
            db
              .prepare(
                "INSERT INTO site_settings(key,value) VALUES('announcement',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
              )
              .bind(data.value),
          );
        case "category": {
          const c = data.category;
          return requireChange(
            db
              .prepare(
                "INSERT INTO categories(id,label,blurb,image,subs,position) VALUES(?,?,?,?,?,(SELECT COALESCE(MAX(position),-1)+1 FROM categories)) ON CONFLICT(id) DO UPDATE SET label=excluded.label,blurb=excluded.blurb,image=excluded.image,subs=excluded.subs",
              )
              .bind(c.id, c.label, c.blurb, c.image, JSON.stringify(c.subs)),
          );
        }
      }
    }
    if (!supabase) throw new Error("No shop data source.");
    let result;
    switch (data.action) {
      case "status":
        result = await supabase.from("orders").update({ status: data.status }).eq("id", data.id);
        break;
      case "save":
        result = data.create
          ? await supabase.from("products").insert(data.product)
          : await supabase.from("products").update(data.product).eq("slug", data.product.slug);
        break;
      case "remove":
        result = await supabase.from("products").delete().eq("slug", data.slug);
        break;
      case "announcement":
        result = await supabase
          .from("site_settings")
          .upsert({ key: "announcement", value: data.value });
        break;
      case "category":
        throw new Error("Connect D1 to edit categories.");
    }
    if (result.error) throw new Error("Could not save the change.");
  });
export const uploadImage = createServerFn({ method: "POST" })
  .middleware([owner])
  .validator((v: unknown) => {
    if (!(v instanceof FormData)) throw new Error("Choose an image.");
    return v;
  })
  .handler(async ({ data, context }) => {
    if (!context.db) throw new Error("Image uploads require R2.");
    const file = data.get("image");
    const { saveImage, imageLimit } = await import("./media.server");
    if (!file || typeof file === "string" || file.size > imageLimit)
      throw new Error("Choose an image up to 8 MB.");
    const { requireBindings } = await import("./storage.server");
    return saveImage(requireBindings().images, await file.arrayBuffer());
  });
export const storageStatus = createServerFn({ method: "POST" })
  .middleware([owner])
  .handler(async () => {
    const { mode, bindings } = await import("./storage.server");
    const env = bindings();
    return {
      mode: mode(env) === "progressive" ? "d1" : mode(env),
      progressive: mode(env) === "progressive",
      sourceConfigured: !!(process.env["SUPABASE_SERVICE_ROLE_KEY"] && process.env["SUPABASE_URL"]),
      bound: !!(env.RY_DB && env.RY_IMAGES),
    };
  });
export const importShop = createServerFn({ method: "POST" })
  .middleware([owner])
  .handler(async ({ context }) => {
    const { mode, bindings } = await import("./storage.server");
    if (mode() !== "migrate" || context.db) throw new Error("Import is disabled.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { migrate } = await import("./migrate.server");
    return migrate(bindings(), supabaseAdmin, context.userId);
  });
