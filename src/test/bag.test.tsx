import { act, renderHook } from "@testing-library/react";
import { beforeEach, expect, it } from "vitest";
import { CartProvider, useCart } from "@/lib/cart";

beforeEach(() => localStorage.clear());

it("opens the bag on add, persists edits and keeps it closed on the next visit", () => {
  const { result, unmount } = renderHook(useCart, { wrapper: CartProvider });
  act(() => result.current.add("aurore-pendant"));
  expect(result.current.drawerOpen).toBe(true);
  act(() => result.current.setQty("aurore-pendant", 2));
  act(() => result.current.closeDrawer());
  expect(result.current.drawerOpen).toBe(false);
  unmount();
  const restored = renderHook(useCart, { wrapper: CartProvider }).result;
  expect(restored.current.drawerOpen).toBe(false);
  expect(restored.current.count).toBe(2);
  act(() => restored.current.setQty("aurore-pendant", 0));
  expect(restored.current.lines).toEqual([]);
});

it("keeps additions within the order quantity limit", () => {
  localStorage.setItem("ry-cart", JSON.stringify([{ slug: "union-bands", qty: 20 }]));
  const { result } = renderHook(useCart, { wrapper: CartProvider });
  act(() => result.current.add("union-bands"));
  expect(result.current.count).toBe(20);
  expect(result.current.drawerOpen).toBe(true);
});
