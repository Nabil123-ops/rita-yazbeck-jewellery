import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Loader } from "@/components/site/Loader";
import { Engraving } from "@/components/site/Engraving";

vi.mock("@tanstack/react-router", () => ({ useRouterState: () => false }));

describe("Boutique intro", () => {
  it("plays on every fresh visit and ignores nested animation events", () => {
    const first = render(<Loader />);
    const intro = screen.getByLabelText("Skip introduction");
    fireEvent.animationEnd(intro);
    expect(intro).toBeInTheDocument();
    fireEvent.animationEnd(first.container.firstElementChild!);
    expect(intro).not.toBeInTheDocument();
    first.unmount();
    render(<Loader />);
    fireEvent.click(screen.getByLabelText("Skip introduction"));
    expect(screen.queryByLabelText("Skip introduction")).toBeNull();
  });

  it("keeps the original logo and loading indicator for six seconds, with a timeout fallback", () => {
    vi.useFakeTimers();
    try {
      const { container } = render(<Loader />);
      expect(container.querySelector(".jewel-intro")).toHaveStyle({ "--intro-time": "6000ms" });
      expect(container.querySelector(".intro-emblem img:first-child")).toHaveAttribute(
        "src",
        "/editorial/ry-emblem.webp",
      );
      expect(container.querySelector(".intro-emblem img:last-child")).toHaveAttribute(
        "src",
        "/editorial/ry-wordmark.webp",
      );
      expect(screen.getByText("Rita Yazbeck Jewellery")).toBeInTheDocument();
      act(() => vi.advanceTimersByTime(5900));
      expect(screen.getByRole("status")).toHaveTextContent("Crafting your experience…");
      act(() => vi.advanceTimersByTime(400));
      expect(screen.queryByRole("status")).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it("restarts the spin when a visit is restored mid-animation", () => {
    const { container } = render(<Loader />);
    const intro = container.firstElementChild;
    fireEvent(window, new PageTransitionEvent("pageshow", { persisted: true }));
    expect(container.firstElementChild).not.toBe(intro);
    expect(screen.getByLabelText("Skip introduction")).toBeInTheDocument();
  });

  it("returns on a back-forward cache restore", () => {
    render(<Loader />);
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByLabelText("Skip introduction")).toBeNull();
    fireEvent(window, new PageTransitionEvent("pageshow", { persisted: true }));
    expect(screen.getByLabelText("Skip introduction")).toBeInTheDocument();
  });
});

it("includes only the requested inscription in the WhatsApp draft", () => {
  render(<Engraving />);
  const input = screen.getByRole("textbox");
  const url = () => new URL(screen.getByRole("link").getAttribute("href")!);
  const original = url().href;
  const inscription = "نور & Élie";
  fireEvent.change(input, { target: { value: inscription } });
  expect(screen.getByText(inscription)).toBeInTheDocument();
  expect(url().pathname).toBe("/96176127888");
  expect(url().searchParams.get("text")).toContain(inscription);
  fireEvent.change(input, { target: { value: "" } });
  expect(url().href).toBe(original);
});
