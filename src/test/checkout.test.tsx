import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PieceImage } from "@/components/site/PieceImage";
import { contactSchema, orderSchema, worldwideEnquiry } from "@/lib/checkout";
import { illustrationFor, photoChoices } from "@/lib/product-images";

const customer = {
  name: "Amal & Élie",
  contact: { kind: "email" as const, value: "amal+gift@example.com" },
};
const order = {
  ...customer,
  destination: "lebanon",
  city: "Beirut",
  address: "Sample street, floor 2",
  payment: "whish_money",
  lines: [{ slug: "union-bands", qty: 1 }],
};

describe("Checkout", () => {
  it("supports either contact method and both Lebanese payment methods", () => {
    expect(orderSchema.parse(order)).toEqual(order);
    const cash = {
      ...order,
      contact: { kind: "phone", value: "+961 70 000 000" },
      payment: "cash_on_delivery",
    };
    expect(orderSchema.parse(cash)).toEqual(cash);
  });
  it("requires a name and a valid contact", () => {
    for (const invalid of [
      { name: "  " },
      { contact: undefined },
      { contact: { kind: "phone", value: "(---)" } },
      { contact: { kind: "email", value: "no-email" } },
    ])
      expect(contactSchema.safeParse({ ...customer, ...invalid }).success).toBe(false);
  });
  it("prevents worldwide enquiries, incomplete orders and other methods from being submitted", () => {
    for (const invalid of [
      { destination: "worldwide" },
      { payment: "western_union" },
      { payment: undefined },
      { address: "" },
      { lines: [] },
    ])
      expect(orderSchema.safeParse({ ...order, ...invalid }).success).toBe(false);
  });
  it("drafts a worldwide enquiry with the chosen contact and pieces", () => {
    const url = new URL(worldwideEnquiry(customer, "France", [{ name: "Céleste Drops", qty: 2 }]));
    expect(url.origin + url.pathname).toBe("https://wa.me/96176127888");
    const message = url.searchParams.get("text");
    for (const text of [
      customer.name,
      customer.contact.value,
      "France",
      "2 × Céleste Drops",
      "Western Union",
      "another method",
    ])
      expect(message).toContain(text);
  });
});

describe("Product photos", () => {
  it("maps all seven presets to distinct previews, including newly created listings", () => {
    const previews = photoChoices.map(([url, slug]) => {
      const src = illustrationFor("new-listing", url);
      expect(src).toBe(`/products/${slug}.webp`);
      return src;
    });
    expect(new Set(previews).size).toBe(7);
    expect(illustrationFor("unknown", "")).toBeUndefined();
  });
  it("prefers the product photo, then labels its illustration if the photo fails", () => {
    render(<PieceImage piece={{ slug: "union-bands", name: "Bands", image_url: "/photo.jpg" }} />);
    const photo = screen.getByAltText("Bands");
    expect(photo).toHaveAttribute("src", "/photo.jpg");
    fireEvent.error(photo);
    expect(screen.getByText("Illustrative preview")).toBeInTheDocument();
    expect(screen.getByRole("img")).toHaveAttribute("src", "/products/union-bands.webp");
  });
});
