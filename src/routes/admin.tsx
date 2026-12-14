import { photoChoices } from "@/lib/product-images";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PieceImage } from "@/components/site/PieceImage";
import { paymentLabel } from "@/lib/checkout";
import { useAuth } from "@/lib/auth";
import { categories, formatPrice, images, type Product } from "@/lib/catalog";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Dashboard — Rita Yazbeck Jewellery" },
      { name: "description", content: "Manage products, orders and announcements." },
      { property: "og:title", content: "Admin Dashboard — Rita Yazbeck" },
      { property: "og:description", content: "Manage the Rita Yazbeck boutique." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Admin,
});

const field =
  "w-full border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:border-foreground";
const statuses = [
  "new",
  "awaiting payment",
  "confirmed",
  "out for delivery",
  "delivered",
  "cancelled",
];

function Admin() {
  const { user, isAdmin, ready } = useAuth();
  const [tab, setTab] = useState<"orders" | "products" | "settings">("orders");
  if (!ready) return <div className="py-24 text-center text-muted-foreground">Loading…</div>;
  if (!user || !isAdmin)
    return (
      <div className="py-24 text-center">
        <p className="text-muted-foreground">This area is for the shop owner only.</p>
        <Link to="/auth" className="inline-block mt-6 border-b border-foreground eyebrow pb-1">
          Sign in
        </Link>
      </div>
    );
  return (
    <div className="mx-auto max-w-7xl px-6 py-14">
      <p className="eyebrow text-beige-dark">Rita Yazbeck</p>
      <h1 className="text-5xl mt-2">Admin Dashboard</h1>
      <div className="flex gap-8 mt-8 mb-10 eyebrow border-b border-border">
        {(["orders", "products", "settings"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`pb-3 -mb-px border-b ${tab === t ? "border-foreground" : "border-transparent text-muted-foreground"}`}
          >
            {t === "settings" ? "Announcement" : t}
          </button>
        ))}
      </div>
      {tab === "orders" && <Orders />}
      {tab === "products" && <Products />}
      {tab === "settings" && <Settings />}
    </div>
  );
}

function Orders() {
  const qc = useQueryClient();
  const { data = [] } = useQuery({
    queryKey: ["admin-orders"],
    queryFn: async () =>
      (await supabase.from("orders").select("*").order("created_at", { ascending: false })).data ??
      [],
  });
  const setStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Order updated");
      qc.invalidateQueries({ queryKey: ["admin-orders"] });
    }
  };
  if (!data.length) return <p className="text-muted-foreground">No orders yet.</p>;
  return (
    <div className="space-y-4">
      {data.map((o) => {
        const items = o.items as { name: string; qty: number; price: number }[];
        return (
          <div key={o.id} className="border border-border p-5 grid md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="font-display text-xl">{o.id}</p>
              <p className="text-muted-foreground">{new Date(o.created_at).toLocaleString()}</p>
              <p className="eyebrow mt-2">{paymentLabel(o.payment)}</p>
            </div>
            <div>
              <p>{o.name}</p>
              <a
                className="underline break-all"
                dir="ltr"
                href={o.phone.includes("@") ? `mailto:${o.phone}` : `tel:${o.phone}`}
              >
                {o.phone}
              </a>
              <p className="text-muted-foreground">
                {o.city} — {o.address}
              </p>
              {o.notes && <p className="italic mt-1">“{o.notes}”</p>}
            </div>
            <div>
              {items.map((i, n) => (
                <p key={n}>
                  {i.qty} × {i.name}
                </p>
              ))}
              <p className="mt-2 font-medium">{formatPrice(Number(o.total))}</p>
            </div>
            <div>
              <select
                value={o.status}
                onChange={(e) => setStatus(o.id, e.target.value)}
                className={field}
              >
                {statuses.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
        );
      })}
    </div>
  );
}

const blank: Product = {
  slug: "",
  name: "",
  price: 0,
  category: "women",
  subcategory: "",
  material: "",
  image_url: images.ring,
  description: "",
  is_new: false,
  active: true,
};

function Products() {
  const qc = useQueryClient();
  const { data = [] } = useQuery({
    queryKey: ["products"],
    queryFn: async () =>
      (
        (await supabase.from("products").select("*").order("created_at", { ascending: false }))
          .data ?? []
      ).map((p) => ({ ...p, price: Number(p.price) })),
  });
  const [edit, setEdit] = useState<Product | null>(null);
  const [isNewItem, setIsNewItem] = useState(false);
  const cat = categories.find((c) => c.id === edit?.category);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!edit) return;
    const row = {
      ...edit,
      slug:
        edit.slug ||
        edit.name
          .toLowerCase()
          .normalize("NFD")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, ""),
    };
    const { error } = isNewItem
      ? await supabase.from("products").insert(row)
      : await supabase.from("products").update(row).eq("slug", edit.slug);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Product saved");
    setEdit(null);
    qc.invalidateQueries({ queryKey: ["products"] });
  }
  async function remove(slug: string) {
    if (!confirm("Delete this product permanently?")) return;
    const { error } = await supabase.from("products").delete().eq("slug", slug);
    if (error) toast.error(error.message);
    else {
      toast.success("Deleted");
      qc.invalidateQueries({ queryKey: ["products"] });
    }
  }

  if (edit)
    return (
      <form onSubmit={save} className="max-w-2xl grid gap-4">
        <h2 className="text-3xl">{isNewItem ? "New product" : `Edit ${edit.name}`}</h2>
        <input
          required
          placeholder="Name"
          value={edit.name}
          onChange={(e) => setEdit({ ...edit, name: e.target.value })}
          className={field}
        />
        <div className="grid grid-cols-2 gap-4">
          <input
            required
            type="number"
            min={0}
            placeholder="Price (USD)"
            value={edit.price}
            onChange={(e) => setEdit({ ...edit, price: Number(e.target.value) })}
            className={field}
          />
          <input
            placeholder="Material (e.g. 18K Yellow Gold · Diamond)"
            value={edit.material}
            onChange={(e) => setEdit({ ...edit, material: e.target.value })}
            className={field}
          />
          <select
            value={edit.category}
            onChange={(e) => setEdit({ ...edit, category: e.target.value, subcategory: "" })}
            className={field}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
          <select
            value={edit.subcategory}
            onChange={(e) => setEdit({ ...edit, subcategory: e.target.value })}
            className={field}
          >
            <option value="">— Sub-category —</option>
            {cat?.subs.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <textarea
          rows={3}
          placeholder="Description"
          value={edit.description}
          onChange={(e) => setEdit({ ...edit, description: e.target.value })}
          className={field}
        />
        <input
          placeholder="Image link"
          value={edit.image_url}
          onChange={(e) => setEdit({ ...edit, image_url: e.target.value })}
          className={field}
        />
        <div className="flex gap-2 flex-wrap">
          {photoChoices.map(([u, slug]) => (
            <button
              type="button"
              key={u}
              onClick={() => setEdit({ ...edit, image_url: u })}
              className={`w-16 h-20 border ${edit.image_url === u ? "border-foreground" : "border-transparent"}`}
            >
              <PieceImage
                thumbnail
                piece={{ slug, image_url: u, name: slug }}
                className="w-full h-full"
              />
            </button>
          ))}
        </div>
        <div className="flex gap-6 text-sm">
          <label className="flex gap-2">
            <input
              type="checkbox"
              checked={edit.is_new}
              onChange={(e) => setEdit({ ...edit, is_new: e.target.checked })}
            />
            New arrival
          </label>
          <label className="flex gap-2">
            <input
              type="checkbox"
              checked={edit.active}
              onChange={(e) => setEdit({ ...edit, active: e.target.checked })}
            />
            Visible in shop
          </label>
        </div>
        <div className="flex gap-4">
          <button className="bg-foreground text-background px-8 py-3 eyebrow">Save</button>
          <button
            type="button"
            onClick={() => setEdit(null)}
            className="border border-foreground px-8 py-3 eyebrow"
          >
            Cancel
          </button>
        </div>
      </form>
    );
  return (
    <div>
      <button
        onClick={() => {
          setEdit(blank);
          setIsNewItem(true);
        }}
        className="bg-foreground text-background px-6 py-3 eyebrow mb-8"
      >
        + Add product
      </button>
      <div className="divide-y divide-border border-y border-border">
        {data.map((p) => (
          <div key={p.slug} className="flex items-center gap-4 py-3 text-sm">
            <PieceImage piece={p} thumbnail className="w-14 h-14" />
            <div className="flex-1">
              <p className="font-display text-lg">{p.name}</p>
              <p className="text-muted-foreground">
                {categories.find((c) => c.id === p.category)?.label} · {p.subcategory}{" "}
                {!p.active && "· hidden"}
              </p>
            </div>
            <span>{formatPrice(p.price)}</span>
            <button
              onClick={() => {
                setEdit(p);
                setIsNewItem(false);
              }}
              className="eyebrow underline"
            >
              Edit
            </button>
            <button onClick={() => remove(p.slug)} className="eyebrow text-destructive">
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function Settings() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["announcement"],
    queryFn: async () =>
      (await supabase.from("site_settings").select("value").eq("key", "announcement").maybeSingle())
        .data?.value ?? "",
  });
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = String(new FormData(e.currentTarget).get("value") ?? "");
    const { error } = await supabase
      .from("site_settings")
      .update({ value })
      .eq("key", "announcement");
    if (error) toast.error(error.message);
    else {
      toast.success("Announcement updated");
      qc.invalidateQueries({ queryKey: ["announcement"] });
    }
  }
  if (data === undefined) return null;
  return (
    <form onSubmit={save} className="max-w-2xl grid gap-4">
      <label className="eyebrow">Top announcement bar</label>
      <input name="value" defaultValue={data} className={field} />
      <button className="bg-foreground text-background px-8 py-3 eyebrow justify-self-start">
        Save
      </button>
    </form>
  );
}
