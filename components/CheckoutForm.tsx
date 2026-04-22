"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { authedFetch } from "@/lib/authedFetch";
import type { CartItem, Order } from "@/store/cartStore";
import { useCartStore } from "@/store/cartStore";
import { DELIVERY_FEE, cartSubtotal } from "@/lib/pricing";

type CheckoutFormProps = {
  items: CartItem[];
};

type FormState = {
  fullName: string;
  email: string;
  phone: string;
  recipientName: string;
  city: string;
  addressLine: string;
  extraAddress: string;
  deliveryDate: string;
  deliveryNotes: string;
  includeMessageCard: boolean;
  cardMessage: string;
  giftWrapNote: string;
  paymentMethod: "demo_card" | "cash_on_delivery";
  cardHolderName: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
};

type Errors = Partial<Record<keyof FormState, string>>;

function isEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

export function CheckoutForm({ items }: CheckoutFormProps) {
  const router = useRouter();
  const clearCart = useCartStore((s) => s.clearCart);
  const setLastOrder = useCartStore((s) => s.setLastOrder);

  const subtotal = useMemo(() => cartSubtotal(items), [items]);
  const total = subtotal + DELIVERY_FEE;
  const defaultCardMessage = items.reduce<string>((acc, i) => {
    if (i.type === "custom-bouquet" && i.bouquet.generatedMessage) return i.bouquet.generatedMessage;
    return acc;
  }, "");

  const [form, setForm] = useState<FormState>({
    fullName: "",
    email: "",
    phone: "",
    recipientName: "",
    city: "",
    addressLine: "",
    extraAddress: "",
    deliveryDate: "",
    deliveryNotes: "",
    includeMessageCard: !!defaultCardMessage,
    cardMessage: defaultCardMessage,
    giftWrapNote: "",
    paymentMethod: "demo_card",
    cardHolderName: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((s) => ({ ...s, [key]: value }));
    setErrors((s) => ({ ...s, [key]: undefined }));
  }

  function validate(): Errors {
    const e: Errors = {};
    if (!form.fullName.trim()) e.fullName = "Full name is required.";
    if (!form.email.trim()) e.email = "Email is required.";
    else if (!isEmail(form.email.trim())) e.email = "Enter a valid email.";
    if (!form.phone.trim()) e.phone = "Phone is required.";
    if (!form.recipientName.trim()) e.recipientName = "Recipient name is required.";
    if (!form.city.trim()) e.city = "City is required.";
    if (!form.addressLine.trim()) e.addressLine = "Address is required.";
    if (!form.deliveryDate) e.deliveryDate = "Delivery date is required.";
    else {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const selected = new Date(form.deliveryDate);
      if (Number.isNaN(selected.getTime()) || selected < today) {
        e.deliveryDate = "Delivery date cannot be in the past.";
      }
    }

    if (form.paymentMethod === "demo_card") {
      if (!form.cardHolderName.trim()) e.cardHolderName = "Card holder name is required.";
      const number = form.cardNumber.replace(/\s+/g, "");
      if (!/^\d{16}$/.test(number)) e.cardNumber = "Enter 16-digit card number.";
      if (!/^\d{2}\/\d{2}$/.test(form.expiry)) e.expiry = "Use MM/YY format.";
      if (!/^\d{3,4}$/.test(form.cvv)) e.cvv = "Enter valid CVV.";
    }
    return e;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 1400));

    const order: Order = {
      orderId: `BB-${Date.now().toString().slice(-8)}`,
      createdAt: new Date().toISOString(),
      customer: {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
      },
      delivery: {
        recipientName: form.recipientName.trim(),
        city: form.city.trim(),
        addressLine: form.addressLine.trim(),
        extraAddress: form.extraAddress.trim() || undefined,
        deliveryDate: form.deliveryDate,
        deliveryNotes: form.deliveryNotes.trim() || undefined,
      },
      items,
      pricing: {
        subtotal,
        deliveryFee: DELIVERY_FEE,
        total,
      },
      paymentMethod: form.paymentMethod,
      status: "confirmed",
      includeMessageCard: form.includeMessageCard,
      cardMessage: form.includeMessageCard ? form.cardMessage.trim() || undefined : undefined,
      giftWrapNote: form.giftWrapNote.trim() || undefined,
    };

    setLastOrder(order);
    try {
      await authedFetch("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          order_data: order,
          total_price: order.pricing.total,
          status: order.status,
        }),
      });
    } catch {
      // Keep checkout working even if API persistence fails.
    }
    clearCart();
    setIsSubmitting(false);
    router.push("/checkout/success");
  }

  function fieldError(key: keyof FormState) {
    return errors[key] ? <p className="mt-1 text-xs text-rose-700">{errors[key]}</p> : null;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <section className="rounded-2xl bg-white/90 p-5 ring-1 ring-black/[0.05]">
        <h3 className="font-serif text-2xl text-[var(--color-ink)]">Customer information</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="text-sm text-[var(--color-muted)]">Full name</label>
            <input className="mt-1 w-full rounded-xl border border-[var(--color-line)] px-3 py-2.5" value={form.fullName} onChange={(e) => setField("fullName", e.target.value)} />
            {fieldError("fullName")}
          </div>
          <div>
            <label className="text-sm text-[var(--color-muted)]">Email</label>
            <input className="mt-1 w-full rounded-xl border border-[var(--color-line)] px-3 py-2.5" value={form.email} onChange={(e) => setField("email", e.target.value)} />
            {fieldError("email")}
          </div>
          <div>
            <label className="text-sm text-[var(--color-muted)]">Phone number</label>
            <input className="mt-1 w-full rounded-xl border border-[var(--color-line)] px-3 py-2.5" value={form.phone} onChange={(e) => setField("phone", e.target.value)} />
            {fieldError("phone")}
          </div>
        </div>
      </section>

      <section className="rounded-2xl bg-white/90 p-5 ring-1 ring-black/[0.05]">
        <h3 className="font-serif text-2xl text-[var(--color-ink)]">Delivery information</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-sm text-[var(--color-muted)]">Recipient name</label>
            <input className="mt-1 w-full rounded-xl border border-[var(--color-line)] px-3 py-2.5" value={form.recipientName} onChange={(e) => setField("recipientName", e.target.value)} />
            {fieldError("recipientName")}
          </div>
          <div>
            <label className="text-sm text-[var(--color-muted)]">City</label>
            <input className="mt-1 w-full rounded-xl border border-[var(--color-line)] px-3 py-2.5" value={form.city} onChange={(e) => setField("city", e.target.value)} />
            {fieldError("city")}
          </div>
          <div className="sm:col-span-2">
            <label className="text-sm text-[var(--color-muted)]">Address line</label>
            <input className="mt-1 w-full rounded-xl border border-[var(--color-line)] px-3 py-2.5" value={form.addressLine} onChange={(e) => setField("addressLine", e.target.value)} />
            {fieldError("addressLine")}
          </div>
          <div className="sm:col-span-2">
            <label className="text-sm text-[var(--color-muted)]">Apartment / villa / building (optional)</label>
            <input className="mt-1 w-full rounded-xl border border-[var(--color-line)] px-3 py-2.5" value={form.extraAddress} onChange={(e) => setField("extraAddress", e.target.value)} />
          </div>
          <div>
            <label className="text-sm text-[var(--color-muted)]">Delivery date</label>
            <input type="date" className="mt-1 w-full rounded-xl border border-[var(--color-line)] px-3 py-2.5" value={form.deliveryDate} onChange={(e) => setField("deliveryDate", e.target.value)} />
            {fieldError("deliveryDate")}
          </div>
          <div>
            <label className="text-sm text-[var(--color-muted)]">Delivery notes (optional)</label>
            <input className="mt-1 w-full rounded-xl border border-[var(--color-line)] px-3 py-2.5" value={form.deliveryNotes} onChange={(e) => setField("deliveryNotes", e.target.value)} />
          </div>
        </div>
      </section>

      <section className="rounded-2xl bg-white/90 p-5 ring-1 ring-black/[0.05]">
        <h3 className="font-serif text-2xl text-[var(--color-ink)]">Gift options</h3>
        <label className="mt-3 flex items-center gap-3 text-sm text-[var(--color-ink)]">
          <input type="checkbox" checked={form.includeMessageCard} onChange={(e) => setField("includeMessageCard", e.target.checked)} />
          Include message card
        </label>
        {form.includeMessageCard ? (
          <div className="mt-3">
            <textarea className="w-full rounded-xl border border-[var(--color-line)] px-3 py-2.5" rows={3} value={form.cardMessage} onChange={(e) => setField("cardMessage", e.target.value)} />
          </div>
        ) : null}
        <div className="mt-3">
          <label className="text-sm text-[var(--color-muted)]">Gift wrap note (optional internal note)</label>
          <input className="mt-1 w-full rounded-xl border border-[var(--color-line)] px-3 py-2.5" value={form.giftWrapNote} onChange={(e) => setField("giftWrapNote", e.target.value)} />
        </div>
      </section>

      <section className="rounded-2xl bg-white/90 p-5 ring-1 ring-black/[0.05]">
        <h3 className="font-serif text-2xl text-[var(--color-ink)]">Payment</h3>
        <div className="mt-3 flex flex-wrap gap-3 text-sm">
          <label className="flex items-center gap-2">
            <input type="radio" name="payment" checked={form.paymentMethod === "demo_card"} onChange={() => setField("paymentMethod", "demo_card")} />
            Demo card
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name="payment" checked={form.paymentMethod === "cash_on_delivery"} onChange={() => setField("paymentMethod", "cash_on_delivery")} />
            Cash on delivery
          </label>
        </div>
        {form.paymentMethod === "demo_card" ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="text-sm text-[var(--color-muted)]">Card holder name</label>
              <input className="mt-1 w-full rounded-xl border border-[var(--color-line)] px-3 py-2.5" value={form.cardHolderName} onChange={(e) => setField("cardHolderName", e.target.value)} />
              {fieldError("cardHolderName")}
            </div>
            <div className="sm:col-span-2">
              <label className="text-sm text-[var(--color-muted)]">Card number</label>
              <input className="mt-1 w-full rounded-xl border border-[var(--color-line)] px-3 py-2.5" value={form.cardNumber} onChange={(e) => setField("cardNumber", e.target.value)} placeholder="4242 4242 4242 4242" />
              {fieldError("cardNumber")}
            </div>
            <div>
              <label className="text-sm text-[var(--color-muted)]">Expiry (MM/YY)</label>
              <input className="mt-1 w-full rounded-xl border border-[var(--color-line)] px-3 py-2.5" value={form.expiry} onChange={(e) => setField("expiry", e.target.value)} placeholder="12/30" />
              {fieldError("expiry")}
            </div>
            <div>
              <label className="text-sm text-[var(--color-muted)]">CVV</label>
              <input className="mt-1 w-full rounded-xl border border-[var(--color-line)] px-3 py-2.5" value={form.cvv} onChange={(e) => setField("cvv", e.target.value)} placeholder="123" />
              {fieldError("cvv")}
            </div>
          </div>
        ) : null}
      </section>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-xl bg-[var(--color-ink)] py-3 text-sm font-medium text-[var(--color-parchment)] transition-opacity hover:opacity-95 disabled:opacity-60"
      >
        {isSubmitting ? "Processing demo payment..." : "Place order"}
      </button>
    </form>
  );
}

