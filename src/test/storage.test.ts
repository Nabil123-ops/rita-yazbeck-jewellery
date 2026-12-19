import { DatabaseSync } from "node:sqlite";
import { describe, it, expect } from "vitest";
import {
  adminRole,
  checkoutD1,
  readOrders,
  readProducts,
  store,
  sourceProject,
  writeProduct,
  type DB,
  type Param,
  type Statement,
} from "@/lib/storage.server";
import { extension, imageLimit } from "@/lib/media.server";
import schema from "../../cloudflare/schema.sql?raw";
import { importHistory, importRole } from "@/lib/migrate.server";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { orderSchema } from "@/lib/checkout";

function fixture() {
  const sql = new DatabaseSync(":memory:");
  sql.exec(schema);
  sql.exec(`INSERT INTO categories VALUES('women','Women','','','[]',0);
 INSERT INTO user_roles VALUES('id','owner','admin');
 INSERT INTO ry_import VALUES(1,'verified','test');`);
  const db: DB = {
    prepare(query: string) {
      const stmt = sql.prepare(query);
      let args: Param[] = [];
      const api: Statement = {
        bind(...params) {
          args = params;
          return api;
        },
        async run() {
          return { meta: { changes: Number(stmt.run(...args).changes) } };
        },
        async first<T>() {
          return (stmt.get(...args) as T | undefined) ?? null;
        },
        async all<T>() {
          return { results: stmt.all(...args) as T[] };
        },
      };
      return api;
    },
    batch(stmts) {
      return Promise.all(stmts.map((stmt) => stmt.run()));
    },
  };
  return { db, sql };
}
const product = {
  slug: "test",
  name: "Test ring",
  price: 25.25,
  category: "women",
  subcategory: "Rings",
  material: "Gold",
  description: "",
  image_url: "",
  active: true,
  is_new: false,
};
const input = orderSchema.parse({
  name: "Test Customer",
  contact: { kind: "email", value: "test@example.test" },
  destination: "lebanon",
  city: "Beirut",
  address: "Example Street",
  payment: "whish_money",
  lines: [{ slug: "test", qty: 2, price: 1 }],
});
describe("Cloudflare shop", () => {
  it("only grants admin access to the matching user", async () => {
    const { db } = fixture();
    expect(await adminRole(db, "owner")).toBe(true);
    expect(await adminRole(db, "customer")).toBe(false);
  });
  it("charges the D1 price, stores the items and limits order history by customer", async () => {
    const { db } = fixture();
    await writeProduct(db, product, true);
    const receipt = await checkoutD1(db, input, "buyer");
    expect(receipt.total).toBe(50.5);
    await checkoutD1(db, { ...input, payment: "cash_on_delivery" }, null);
    expect(await readOrders(db, "buyer", 0)).toMatchObject([
      { id: receipt.id, status: "awaiting payment", items: [{ price: 25.25, qty: 2 }] },
    ]);
    expect(await readOrders(db, "someone-else", 0)).toEqual([]);
    expect(await readOrders(db, null, 0)).toHaveLength(2);
  });
  it("coalesces concurrent checkout retries but allows a fresh purchase", async () => {
    const { db } = fixture();
    await writeProduct(db, product, true);
    const checkout = { ...input, requestId: crypto.randomUUID() };
    const [a, b] = await Promise.all([
      checkoutD1(db, checkout, null),
      checkoutD1(db, checkout, null),
    ]);
    expect(a).toEqual(b);
    expect(await readOrders(db, null, 0)).toHaveLength(1);
    const again = await checkoutD1(db, { ...checkout, requestId: crypto.randomUUID() }, null);
    expect(again.id).not.toBe(a.id);
  });
  it("never publishes or sells hidden products", async () => {
    const { db } = fixture();
    await writeProduct(db, { ...product, active: false }, true);
    expect(await readProducts(db)).toHaveLength(0);
    expect(await readProducts(db, true)).toHaveLength(1);
    await expect(checkoutD1(db, input, null)).rejects.toThrow("no longer available");
    expect(await readOrders(db, null, 0)).toHaveLength(0);
  });
  it("blocks writes during transfer and refuses partial activation", async () => {
    const { db, sql } = fixture();
    expect(await store(false, { RY_STORE: "lovable" })).toBeNull();
    await expect(store(true, { RY_STORE: "migrate" })).rejects.toThrow("transferring");
    await expect(store(false, { RY_STORE: "d1" })).rejects.toThrow("Bind");
    sql.exec("UPDATE ry_import SET state='0/0'");
    await expect(
      store(true, {
        RY_STORE: "d1",
        RY_DB: db,
        RY_IMAGES: { get: async () => null, put: async () => null },
      }),
    ).rejects.toThrow("not been verified");
  });
  it("only activates a verified import belonging to this storefront", async () => {
    const { db, sql } = fixture();
    const env = {
      RY_STORE: "d1",
      RY_DB: db,
      RY_IMAGES: { get: async () => null, put: async () => null },
    };
    await expect(store(false, env)).rejects.toThrow("not been verified");
    sql.prepare("UPDATE ry_import SET source=?").run(sourceProject());
    expect(await store(true, env)).toBe(db);
  });
  it("only imports the signed-in customer's own records and never promotes new signups", async () => {
    const { db, sql } = fixture();
    sql.exec("INSERT INTO ry_backfill(scope,done) VALUES('cutover',1)");
    const env = {
      RY_STORE: "progressive",
      RY_DB: db,
      RY_IMAGES: { get: async () => null, put: async () => null },
    };
    const roles = [
      { user_id: "customer", id: "r1", role: "admin" },
      { user_id: "customer", id: "r2", role: "user" },
      { user_id: "other", id: "r3", role: "admin" },
    ];
    const account = {
      userId: "customer",
      joined: "2099-01-01T00:00:00Z",
      supabase: {
        from: () => ({ select: () => ({ eq: () => ({ data: roles, error: null }) }) }),
      } as unknown as SupabaseClient<Database>,
    };
    await importRole(db, account);
    expect(await adminRole(db, "customer")).toBe(false);
    expect(await adminRole(db, "other")).toBe(false);
    expect(sql.prepare("SELECT role FROM user_roles WHERE user_id='customer'").get()).toMatchObject(
      { role: "user" },
    );
    await expect(importHistory(env, account, "orders")).rejects.toThrow("Owner access");
    await expect(importHistory(env, account, "products")).rejects.toThrow("Owner access");
  });
  it("rejects disguised HTML and oversized files", () => {
    expect(() =>
      extension(new TextEncoder().encode("<html>This is not a photo</html>").buffer),
    ).toThrow();
    expect(() => extension(new ArrayBuffer(imageLimit + 1))).toThrow();
  });
});
