import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { products } from "./catalog";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(6).max(30),
  city: z.string().trim().min(2).max(80),
  address: z.string().trim().min(5).max(300),
  notes: z.string().trim().max(500).optional(),
  lines: z.array(z.object({ slug: z.string(), qty: z.number().int().min(1).max(20) })).min(1).max(30),
});

const cfApi = () => `${(process.env["CONNECTOR_GATEWAY_BASE_URL"] ?? "https://connector-gateway.lovable.dev").replace(/\/$/, "")}/cloudflare/client/v4`;

export const placeOrder = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => schema.parse(d))
  .handler(async ({ data }) => {
    // Prices are always taken from the server catalogue, never from the browser.
    const items = data.lines.map((l) => {
      const p = products.find((x) => x.slug === l.slug);
      if (!p) throw new Error("Unknown product");
      return { slug: p.slug, name: p.name, price: p.price, qty: l.qty };
    });
    const total = items.reduce((a, i) => a + i.price * i.qty, 0);
    const id = `RY-${Date.now().toString(36).toUpperCase()}`;

    const { LOVABLE_API_KEY, CLOUDFLARE_API_KEY, CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_D1_DATABASE_ID } = process.env;
    if (!LOVABLE_API_KEY || !CLOUDFLARE_API_KEY || !CLOUDFLARE_ACCOUNT_ID || !CLOUDFLARE_D1_DATABASE_ID) {
      throw new Error("Order storage is not connected yet. Please contact us by phone to place your order.");
    }
    const q = async (sql: string, params: unknown[] = []) => {
      const r = await fetch(`${cfApi()}/accounts/${CLOUDFLARE_ACCOUNT_ID}/d1/database/${CLOUDFLARE_D1_DATABASE_ID}/query`, {
        method: "POST",
        headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "X-Connection-Api-Key": CLOUDFLARE_API_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({ sql, params }),
      });
      const body = await r.text();
      if (!r.ok) { console.error(`D1 failed [${r.status}]: ${body}`); throw new Error("We couldn't save your order. Please try again."); }
    };
    await q(`CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, created_at TEXT, name TEXT, phone TEXT, city TEXT, address TEXT, notes TEXT, items TEXT, total REAL, payment TEXT, status TEXT)`);
    await q(`INSERT INTO orders VALUES (?,?,?,?,?,?,?,?,?,?,?)`, [id, new Date().toISOString(), data.name, data.phone, data.city, data.address, data.notes ?? "", JSON.stringify(items), total, "cash_on_delivery", "new"]);
    return { id, total };
  });
