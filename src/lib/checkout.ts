import { z } from "zod";
import { whatsapp } from "./jewellery";

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  contact: z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("email"), value: z.string().trim().max(254).email() }),
    z.object({
      kind: z.literal("phone"),
      value: z
        .string()
        .trim()
        .max(30)
        .regex(/^\+?[\d\s().-]+$/)
        .refine((value) => /^\d{7,15}$/.test(value.replace(/\D/g, ""))),
    }),
  ]),
});

export const orderSchema = contactSchema.extend({
  requestId: z.string().uuid().optional(),
  destination: z.literal("lebanon"),
  payment: z.enum(["cash_on_delivery", "whish_money"]),
  city: z.string().trim().min(2).max(80),
  address: z.string().trim().min(5).max(300),
  notes: z.string().trim().max(500).optional(),
  lines: z
    .array(z.object({ slug: z.string().min(1).max(100), qty: z.number().int().min(1).max(20) }))
    .min(1)
    .max(30),
});
export type OrderInput = z.infer<typeof orderSchema>;
export type Payment = OrderInput["payment"];

export function paymentLabel(payment: string) {
  if (payment === "whish_money") return "Whish Money";
  if (payment === "cash_on_delivery") return "Cash on Delivery";
  return payment;
}

export function worldwideEnquiry(
  customer: z.infer<typeof contactSchema>,
  country: string,
  pieces: { name: string; qty: number }[],
) {
  return whatsapp(
    [
      "Hello Rita Yazbeck Jewellery, I’m interested in an international order.",
      customer.name,
      customer.contact.value,
      country.trim() && `Destination — ${country.trim()}`,
      ...pieces.map((p) => `${p.qty} × ${p.name}`),
      "Could you confirm availability, delivery costs and the final total? Can I pay by Western Union or another method?",
    ]
      .filter(Boolean)
      .join("\n"),
  );
}
