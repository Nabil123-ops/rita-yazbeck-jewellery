import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [{ title: "Contact & Concierge — Rita Yazbeck Jewellery" }, { name: "description", content: "Speak with the Rita Yazbeck jewellery concierge about orders, sizing and custom designs." }, { property: "og:title", content: "Contact & Concierge — Rita Yazbeck Jewellery" }, { property: "og:description", content: "Speak with the Rita Yazbeck jewellery concierge about orders, sizing and custom designs." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: () => (
    <div className="mx-auto max-w-2xl px-6 py-20 text-center">
      <p className="eyebrow text-beige-dark">Concierge</p><h1 className="text-5xl mt-4">Contact us</h1>
      <p className="mt-6 text-muted-foreground">For orders, sizing, engraving or a custom design, our concierge is here for you. All orders are paid in cash on delivery.</p>
      <div className="mt-10 border border-border p-8 bg-ivory space-y-2"><p className="eyebrow">Opening hours</p><p>Monday – Saturday · 10:00 – 19:00</p></div>
    </div>
  ),
});
