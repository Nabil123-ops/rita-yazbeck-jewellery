import { fireEvent, render, screen } from "@testing-library/react";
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
