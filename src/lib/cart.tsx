import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type CartLine = { slug: string; qty: number };
type Ctx = { lines: CartLine[]; add: (slug: string) => void; setQty: (slug: string, qty: number) => void; clear: () => void; count: number };
const CartCtx = createContext<Ctx | null>(null);
const KEY = "ry-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  useEffect(() => { try { setLines(JSON.parse(localStorage.getItem(KEY) ?? "[]")); } catch { /* ignore */ } }, []);
  const save = (l: CartLine[]) => { setLines(l); localStorage.setItem(KEY, JSON.stringify(l)); };
  const add = (slug: string) => {
    const ex = lines.find((l) => l.slug === slug);
    save(ex ? lines.map((l) => (l.slug === slug ? { ...l, qty: l.qty + 1 } : l)) : [...lines, { slug, qty: 1 }]);
  };
  const setQty = (slug: string, qty: number) => save(qty <= 0 ? lines.filter((l) => l.slug !== slug) : lines.map((l) => (l.slug === slug ? { ...l, qty } : l)));
  return <CartCtx.Provider value={{ lines, add, setQty, clear: () => save([]), count: lines.reduce((a, l) => a + l.qty, 0) }}>{children}</CartCtx.Provider>;
}
export function useCart() { const c = useContext(CartCtx); if (!c) throw new Error("CartProvider missing"); return c; }
