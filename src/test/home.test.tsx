import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { I18nProvider } from "@/lib/i18n";
import { Route } from "@/routes/index";

vi.mock("@tanstack/react-query", async (load) => ({
  ...(await load<typeof import("@tanstack/react-query")>()),
  useQuery: () => ({ data: [] }),
}));
vi.mock("@tanstack/react-router", async (load) => ({
  ...(await load<typeof import("@tanstack/react-router")>()),
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
}));

const Home = Route.options.component!;
afterEach(() => {
  localStorage.removeItem("ry-lang");
  document.documentElement.dir = "ltr";
  document.documentElement.lang = "en";
});

it("keeps the selected collection in sync across arrows, direct selections and keyboard wraparound", () => {
  render(<Home />);
  const next = screen.getByRole("button", { name: "Next collection" });
  const first = screen.getByRole("button", { name: "The new collection" });
  const last = screen.getByRole("button", { name: "Earrings" });
  fireEvent.keyDown(next, { key: "ArrowLeft" });
  expect(last).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(next);
  expect(first).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(last);
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("A little light every day");
  expect(screen.queryByRole("button", { name: "Shop the look" })).toBeNull();
});

it("reverses horizontal navigation in Arabic and ignores vertical scrolling and pinch gestures", () => {
  localStorage.setItem("ry-lang", "ar");
  render(
    <I18nProvider>
      <Home />
    </I18nProvider>,
  );
  const region = screen.getByRole("region", { name: "المجموعات" });
  const start = { clientX: 80, clientY: 160 };
  const end = { clientX: 200, clientY: 160 };
  fireEvent.touchStart(region, { touches: [start] });
  fireEvent.touchEnd(region, { changedTouches: [{ ...end, clientY: 360 }] });
  fireEvent.touchStart(region, { touches: [start, end] });
  fireEvent.touchEnd(region, { changedTouches: [end] });
  expect(region).toHaveAttribute("data-image", "gold");
  fireEvent.touchStart(region, { touches: [start] });
  fireEvent.touchEnd(region, { changedTouches: [end] });
  expect(region).toHaveAttribute("data-image", "bridal");
  fireEvent.keyDown(screen.getByRole("button", { name: "المجموعة التالية" }), { key: "ArrowLeft" });
  expect(region).toHaveAttribute("data-image", "earrings");
});
