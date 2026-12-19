import { createServerFn } from "@tanstack/react-start";
import { orderSchema, type OrderInput } from "./checkout";
import { requireShopAuth } from "./shop-auth";

async function saveOrder(data: OrderInput, userId: string | null) {
  const { store, checkoutD1 } = await import("./storage.server");
  const db = await store(true);
  if (db) return checkoutD1(db, data, userId);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  // Prices always come from the database, never from the browser.
  const { data: prods, error } = await supabaseAdmin
    .from("products")
    .select("slug,name,price")
    .in(
      "slug",
      data.lines.map((l) => l.slug),
    )
    .eq("active", true);
  if (error) throw new Error("We couldn't check prices. Please try again.");
  const items = data.lines.map((l) => {
    const p = prods.find((x) => x.slug === l.slug);
    if (!p) throw new Error("One of the pieces in your bag is no longer available.");
    return { slug: p.slug, name: p.name, price: Number(p.price), qty: l.qty };
  });
  const total = items.reduce((a, i) => a + i.price * i.qty, 0);
  const id = `RY-${Date.now().toString(36).toUpperCase()}`;
  const { error: e2 } = await supabaseAdmin.from("orders").insert({
    id,
    user_id: userId,
    name: data.name,
    // The existing orders table has one required text field for contact details.
    phone: data.contact.value,
    city: data.city,
    address: data.address,
    notes: data.notes ?? "",
    items,
    total,
    payment: data.payment,
    status: data.payment === "whish_money" ? "awaiting payment" : "new",
  });
  if (e2) {
    console.error(e2);
    throw new Error("We couldn't save your order. Please try again.");
  }
  return { id, total, payment: data.payment };
}

export const placeOrder = createServerFn({ method: "POST" })
  .validator((d: unknown) => orderSchema.parse(d))
  .handler(({ data }) => saveOrder(data, null));

export const placeOrderSignedIn = createServerFn({ method: "POST" })
  .middleware([requireShopAuth])
  .validator((d: unknown) => orderSchema.parse(d))
  .handler(({ data, context }) => saveOrder(data, context.userId));
