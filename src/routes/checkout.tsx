import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ChevronDown,
  Gift,
  ArrowRight,
  Banknote,
  Check,
  Globe2,
  Mail,
  MapPin,
  Phone,
  Wallet,
} from "lucide-react";
import { formatPrice, productsQuery } from "@/lib/catalog";
import { useCart } from "@/lib/cart";
import { useI18n } from "@/lib/i18n";
import { placeOrder, placeOrderSignedIn } from "@/lib/orders.functions";
import { useAuth } from "@/lib/auth";
import { contactSchema, orderSchema, worldwideEnquiry, type Payment } from "@/lib/checkout";
import { whatsapp } from "@/lib/jewellery";
import { OrderHelp } from "@/components/site/OrderHelp";
import { PieceImage } from "@/components/site/PieceImage";
import { WhatsAppIcon } from "@/components/site/Brand";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — Rita Yazbeck Jewellery" },
      {
        name: "description",
        content:
          "Choose Whish Money or cash on delivery in Lebanon, or contact the owner for worldwide orders.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Checkout,
});

type Receipt = { id: string; total: number; payment: Payment };
type Destination = "lebanon" | "worldwide";

function Confirmation({ receipt }: { receipt: Receipt }) {
  const { t } = useI18n();
  const whish = receipt.payment === "whish_money";
  const draft = `Hello Rita Yazbeck Jewellery, please confirm the Whish Money transfer details for order ${receipt.id} (${formatPrice(receipt.total)}).`;
  return (
    <section className="receipt mx-auto max-w-xl px-6 py-20 text-center animate-rise" role="status">
      <div className="receipt-seal">
        <Check />
      </div>
      <p className="eyebrow text-beige-dark">{t("thankYou")}</p>
      <h1 className="text-5xl my-5">{whish ? t("pending") : t("received")}</h1>
      <div className="bg-ivory py-5 px-4">
        <p dir="ltr" className="text-lg">
          {receipt.id} · {formatPrice(receipt.total)}
        </p>
        <p className="text-sm mt-1">
          {whish ? "Whish Money" : t("cod")} · {t("lebanon")}
        </p>
      </div>
      <p className="mt-6 text-muted-foreground leading-7">
        {whish ? t("whishNext") : t("codNext")}
      </p>
      {whish && (
        <a className="action mt-6" href={whatsapp(draft)} target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon />
          {t("owner")}
        </a>
      )}
      <div>
        <Link to="/" className="text-link mt-8">
          {t("home")}
        </Link>
      </div>
    </section>
  );
}

function Choice({
  name,
  value,
  checked,
  onSelect,
  children,
}: {
  name: string;
  value: string;
  checked: boolean;
  onSelect: () => void;
  children: ReactNode;
}) {
  return (
    <label className="checkout-choice" data-checked={checked}>
      <input
        type="radio"
        required
        name={name}
        value={value}
        checked={checked}
        onChange={onSelect}
      />
      {children}
    </label>
  );
}

function Checkout() {
  const { t } = useI18n();
  const { data: all = [], isPending, isError } = useQuery(productsQuery);
  const { lines, clear } = useCart();
  const { user } = useAuth();
  const cache = useQueryClient();
  const guest = useServerFn(placeOrder);
  const customer = useServerFn(placeOrderSignedIn);
  const [showOrder, setShowOrder] = useState(false);
  const [name, setName] = useState("");
  const [kind, setKind] = useState<"email" | "phone">("phone");
  const [contact, setContact] = useState({ email: "", phone: "" });
  const [editing, setEditing] = useState(true);
  const [destination, setDestination] = useState<Destination>();
  const [payment, setPayment] = useState<Payment>();
  const [country, setCountry] = useState("");
  const [address, setAddress] = useState({ city: "", street: "", notes: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [receipt, setReceipt] = useState<Receipt>();
  const requestId = useRef<string | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const details = { name: name.trim(), contact: { kind, value: contact[kind].trim() } };
  const rows = lines.flatMap((line) => {
    const piece = all.find((p) => p.active && p.slug === line.slug);
    return piece ? [{ piece, qty: line.qty }] : [];
  });
  const total = rows.reduce((sum, row) => sum + row.piece.price * row.qty, 0);

  function moveToStep(edit: boolean) {
    setErr("");
    setEditing(edit);
    setShowOrder(false);
    requestAnimationFrame(() => {
      top.current?.focus({ preventScroll: true });
      top.current?.scrollIntoView({ block: "start" });
    });
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setErr("");
    if (editing) {
      const result = contactSchema.safeParse(details);
      if (!result.success) {
        setErr(
          result.error.issues[0]?.path[0] === "name"
            ? t("invalidName")
            : t(kind === "phone" ? "invalidPhone" : "invalidEmail"),
        );
        return;
      }
      moveToStep(false);
      return;
    }
    if (destination !== "lebanon") return;
    const order = orderSchema.safeParse({
      ...details,
      destination,
      payment,
      city: address.city,
      address: address.street,
      notes: address.notes,
      lines,
    });
    if (!order.success) {
      setErr(t("invalidOrder"));
      return;
    }
    setBusy(true);
    try {
      const send = user ? customer : guest;
      requestId.current ??= crypto.randomUUID();
      const saved = await send({ data: { ...order.data, requestId: requestId.current } });
      requestId.current = null;
      setReceipt(saved);
      clear();
      void cache.invalidateQueries({ queryKey: ["my-orders"] });
      void cache.invalidateQueries({ queryKey: ["admin-orders"] });
      window.scrollTo(0, 0);
    } catch {
      setErr(t("failedOrder"));
    } finally {
      setBusy(false);
    }
  }

  if (receipt) return <Confirmation receipt={receipt} />;
  if (!lines.length)
    return (
      <div className="py-24 text-center">
        <p>{t("emptyBag")}</p>
        <Link className="text-link mt-6" to="/shop">
          {t("allJewellery")}
        </Link>
      </div>
    );
  if (isPending)
    return (
      <p role="status" className="py-20 text-center">
        {t("loading")}
      </p>
    );
  if (isError || rows.length !== lines.length)
    return (
      <p className="py-20 px-6 text-center">
        {t("verifyItems")}{" "}
        <Link className="underline" to="/cart">
          {t("editBag")}
        </Link>
      </p>
    );

  return (
    <div className="order-wrap">
      <h1 className="order-title">{t("checkout")}</h1>
      <div className="order-layout">
        <div ref={top} tabIndex={-1} className="checkout-flow" data-editing={editing}>
          <div className="checkout-step" aria-current={editing ? "step" : undefined}>
            <span>{editing ? "01" : <Check size={16} />}</span>
            <h2>{t("contactDetails")}</h2>
            {!editing && (
              <button type="button" disabled={busy} onClick={() => moveToStep(true)}>
                {t("change")}
              </button>
            )}
          </div>
          {!editing && (
            <p className="text-sm ms-12 mb-6 break-words">
              <bdi>{details.name}</bdi> · <bdi dir="ltr">{details.contact.value}</bdi>
            </p>
          )}
          <form onSubmit={submit}>
            <fieldset disabled={busy} className="grid gap-5 min-w-0">
              {editing ? (
                <>
                  <p className="text-muted-foreground">{t("contactHint")}</p>
                  <label>
                    {t("fullName")}
                    <input
                      className="order-field"
                      name="name"
                      autoComplete="name"
                      required
                      minLength={2}
                      maxLength={100}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </label>
                  <div
                    role="radiogroup"
                    aria-label={t("contact")}
                    className="choice-pair contact-options"
                  >
                    <Choice
                      name="contactKind"
                      value="phone"
                      checked={kind === "phone"}
                      onSelect={() => {
                        setKind("phone");
                        setErr("");
                      }}
                    >
                      <Phone />
                      {t("telephone")}
                    </Choice>
                    <Choice
                      name="contactKind"
                      value="email"
                      checked={kind === "email"}
                      onSelect={() => {
                        setKind("email");
                        setErr("");
                      }}
                    >
                      <Mail />
                      {t("email")}
                    </Choice>
                  </div>
                  <label>
                    {kind === "phone" ? t("telephone") : t("email")}
                    <input
                      placeholder={kind === "phone" ? "+961 00 000 000" : "name@example.com"}
                      key={kind}
                      className="order-field"
                      dir="ltr"
                      name={kind}
                      type={kind === "phone" ? "tel" : "email"}
                      autoComplete={kind === "phone" ? "tel" : "email"}
                      value={contact[kind]}
                      maxLength={kind === "phone" ? 30 : 254}
                      required
                      onChange={(e) => setContact({ ...contact, [kind]: e.target.value })}
                    />
                  </label>
                  <button type="submit" className="action">
                    {t("nextStep")}
                    <ArrowRight />
                  </button>
                </>
              ) : (
                <>
                  <div className="checkout-step border-t pt-6" aria-current="step">
                    <span>02</span>
                    <h2>{t("delivery")}</h2>
                  </div>
                  <fieldset>
                    <legend className="mb-3">{t("destination")}</legend>
                    <div className="choice-pair">
                      <Choice
                        name="destination"
                        value="lebanon"
                        checked={destination === "lebanon"}
                        onSelect={() => {
                          setDestination("lebanon");
                          setErr("");
                        }}
                      >
                        <MapPin />
                        {t("lebanon")}
                      </Choice>
                      <Choice
                        name="destination"
                        value="worldwide"
                        checked={destination === "worldwide"}
                        onSelect={() => {
                          setDestination("worldwide");
                          setPayment(undefined);
                          setErr("");
                        }}
                      >
                        <Globe2 />
                        {t("global")}
                      </Choice>
                    </div>
                  </fieldset>
                  {destination === "worldwide" && (
                    <section className="checkout-global animate-rise">
                      <h3 className="text-3xl">{t("owner")}</h3>
                      <p>{t("worldHint")}</p>
                      <label>
                        {t("country")}
                        <input
                          className="order-field"
                          name="country"
                          autoComplete="country-name"
                          maxLength={80}
                          value={country}
                          onChange={(e) => setCountry(e.target.value)}
                        />
                      </label>
                      <a
                        className="action"
                        href={worldwideEnquiry(
                          details,
                          country,
                          rows.map(({ piece, qty }) => ({ name: piece.name, qty })),
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <WhatsAppIcon />
                        {t("chat")}
                      </a>
                      <p className="text-xs leading-5">{t("draftHint")}</p>
                    </section>
                  )}
                  {destination === "lebanon" && (
                    <div className="grid gap-5 animate-rise">
                      <fieldset className="grid gap-3">
                        <legend className="mb-3">{t("paymentMethod")}</legend>
                        <Choice
                          name="payment"
                          value="cash_on_delivery"
                          checked={payment === "cash_on_delivery"}
                          onSelect={() => setPayment("cash_on_delivery")}
                        >
                          <Banknote />
                          <span>
                            {t("cod")}
                            <small>{t("codHint")}</small>
                          </span>
                        </Choice>
                        <Choice
                          name="payment"
                          value="whish_money"
                          checked={payment === "whish_money"}
                          onSelect={() => setPayment("whish_money")}
                        >
                          <Wallet />
                          <span>
                            Whish Money<small>{t("whishHint")}</small>
                          </span>
                        </Choice>
                      </fieldset>
                      <label>
                        {t("city")}
                        <input
                          className="order-field"
                          name="city"
                          required
                          autoComplete="address-level2"
                          value={address.city}
                          minLength={2}
                          maxLength={80}
                          onChange={(e) => setAddress({ ...address, city: e.target.value })}
                        />
                      </label>
                      <label>
                        {t("address")}
                        <textarea
                          className="order-field"
                          name="address"
                          autoComplete="street-address"
                          required
                          rows={2}
                          minLength={5}
                          maxLength={300}
                          placeholder={t("addressHint")}
                          value={address.street}
                          onChange={(e) => setAddress({ ...address, street: e.target.value })}
                        />
                      </label>
                      <label>
                        {t("notes")}
                        <textarea
                          className="order-field"
                          rows={2}
                          name="notes"
                          placeholder={t("notesHint")}
                          maxLength={500}
                          value={address.notes}
                          onChange={(e) => setAddress({ ...address, notes: e.target.value })}
                        />
                      </label>
                      <button type="submit" disabled={busy} className="action disabled:opacity-50">
                        {busy ? t("busy") : t("orderButton")} ·{" "}
                        <bdi dir="ltr">{formatPrice(total)}</bdi>
                      </button>
                    </div>
                  )}
                </>
              )}
            </fieldset>
            {err && (
              <p role="alert" className="text-destructive mt-4">
                {err}
              </p>
            )}
          </form>
          {editing && (
            <div className="checkout-step mt-8 border-t pt-6 text-muted-foreground">
              <span>02</span>
              <h2>{t("delivery")}</h2>
            </div>
          )}
        </div>
        <aside className="order-panel checkout-summary">
          <button
            className="order-toggle"
            aria-expanded={showOrder}
            aria-controls="order-items"
            onClick={() => setShowOrder(!showOrder)}
          >
            <span>
              {t("summary")} <ChevronDown size={16} />
            </span>
            <bdi dir="ltr">{formatPrice(total)}</bdi>
          </button>
          <div id="order-items" data-open={showOrder}>
            <div className="order-cover">
              <h2>{t("summary")}</h2>
              <Link to="/cart">{t("editBag")}</Link>
            </div>
            <div className="order-inner">
              <div className="order-items">
                {rows.map(({ piece, qty }) => (
                  <div key={piece.slug} className="order-item">
                    <PieceImage piece={piece} thumbnail className="aspect-square" />
                    <div>
                      <h3>{piece.name}</h3>
                      <p dir="ltr" className="text-xs text-muted-foreground mt-1">
                        {qty} × {formatPrice(piece.price)}
                      </p>
                    </div>
                    <bdi dir="ltr">{formatPrice(piece.price * qty)}</bdi>
                  </div>
                ))}
              </div>
              <div className="subtotal">
                <h3>{t("itemTotal")}</h3>
                <bdi dir="ltr">{formatPrice(total)}</bdi>
              </div>
              <div className="order-note flex gap-3 items-center">
                <Gift className="shrink-0" size={19} />
                {t("giftText")}
              </div>
            </div>
            <OrderHelp />
          </div>
        </aside>
      </div>
    </div>
  );
}
