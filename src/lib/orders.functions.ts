import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(6).max(30),
  city: z.string().trim().min(2).max(80),
  address: z.string().trim().min(5).max(300),
  notes: z.string().trim().max(500).optional(),
  lines: z.array(z.object({ slug: z.string().max(100), qty: z.number().int().min(1).max(20) })).min(1).max(30),
});
type Input = z.infer<typeof schema>;

async function saveOrder(data: Input, userId: string | null) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  // Prices always come from the database, never from the browser.
  const { data: prods, error } = await supabaseAdmin.from("products").select("slug,name,price").in("slug", data.lines.map((l) => l.slug)).eq("active", true);
  if (error) throw new Error("We couldn't check prices. Please try again.");
  const items = data.lines.map((l) => {
    const p = prods.find((x) => x.slug === l.slug);
    if (!p) throw new Error("One of the pieces in your bag is no longer available.");
    return { slug: p.slug, name: p.name, price: Number(p.price), qty: l.qty };
  });
  const total = items.reduce((a, i) => a + i.price * i.qty, 0);
  const id = `RY-${Date.now().toString(36).toUpperCase()}`;
  const { error: e2 } = await supabaseAdmin.from("orders").insert({
    id, user_id: userId, name: data.name, phone: data.phone, city: data.city, address: data.address,
    notes: data.notes ?? "", items, total, payment: "cash_on_delivery",
  });
  if (e2) { console.error(e2); throw new Error("We couldn't save your order. Please try again."); }
  return { id, total };
}

export const placeOrder = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => schema.parse(d))
  .handler(({ data }) => saveOrder(data, null));

export const placeOrderSignedIn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => schema.parse(d))
  .handler(({ data, context }) => saveOrder(data, context.userId));
