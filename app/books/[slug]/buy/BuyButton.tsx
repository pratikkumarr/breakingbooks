"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import { buttonStyles } from "@/components/ui/button-styles";
import { Notice } from "@/components/ui/Notice";
import { supportEmail } from "@/lib/site";
import { confirmPayment, startCheckout } from "@/app/books/actions";

type RazorpayResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayInstance = { open: () => void; on: (event: string, cb: (res: { error?: { description?: string } }) => void) => void };
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

const SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";

function loadCheckout(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT}"]`);
    const s = existing ?? document.createElement("script");
    s.addEventListener("load", () => resolve(true), { once: true });
    s.addEventListener("error", () => resolve(false), { once: true });
    if (!existing) {
      s.src = SCRIPT;
      s.async = true;
      document.body.appendChild(s);
    }
  });
}

type Status = "idle" | "starting" | "open" | "verifying" | "paid" | "pending" | "error";

export function BuyButton({ slug, label }: { slug: string; label: string }) {
  const router = useRouter();
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const statusRef = useRef<HTMLDivElement>(null);

  function fail(text: string) {
    setStatus("error");
    setMessage(text);
    requestAnimationFrame(() => statusRef.current?.focus());
  }

  async function buy() {
    setStatus("starting");
    setMessage("");
    const [loaded, start] = await Promise.all([loadCheckout(), startCheckout(slug)]);

    if (!start.ok) {
      if (start.error === "login") return router.push(`/login?next=${encodeURIComponent(`/books/${slug}/buy`)}`);
      if (start.error === "owned") return router.refresh();
      if (start.error === "sold-out") return fail("The launch offer has ended. Refresh the page to see the current price.");
      return fail("We couldn't start the payment. Please try again in a minute.");
    }
    if (!loaded || !window.Razorpay) return fail("The payment window couldn't load. Check your internet connection and try again.");

    const rzp = new window.Razorpay({
      key: start.keyId,
      order_id: start.orderId,
      amount: start.amount,
      currency: start.currency,
      name: start.merchantName,
      description: start.description,
      prefill: start.prefill,
      theme: { color: "#2D6A43" },
      modal: { ondismiss: () => setStatus((s) => (s === "open" ? "idle" : s)) },
      handler: async (res: RazorpayResponse) => {
        setStatus("verifying");
        const result = await confirmPayment({
          orderId: res.razorpay_order_id,
          paymentId: res.razorpay_payment_id,
          signature: res.razorpay_signature,
        });
        if (result.ok && result.status === "paid") {
          setStatus("paid");
          router.refresh();
        } else if (result.ok) {
          setStatus("pending");
          setMessage("Payment received. We're confirming it with the bank; your PDF will appear in My Library within a few minutes.");
        } else {
          fail(`We couldn't confirm the payment. If money was taken, don't pay again: email ${supportEmail} with payment ID ${res.razorpay_payment_id} and we'll sort it out.`);
        }
      },
    });
    rzp.on("payment.failed", (res) => {
      fail(`Payment failed${res.error?.description ? `: ${res.error.description}` : ""}. No money was taken for this attempt. You can try again.`);
    });
    setStatus("open");
    rzp.open();
  }

  const busy = status === "starting" || status === "open" || status === "verifying";

  return (
    <div className="flex flex-col gap-3">
      <button type="button" onClick={buy} disabled={busy || status === "paid"} className={buttonStyles({ variant: "warm", size: "lg", fullWidth: true })}>
        {busy ? <Loader2 aria-hidden="true" className="h-5 w-5 animate-spin" /> : <Lock aria-hidden="true" className="h-5 w-5" />}
        {status === "verifying" ? "Confirming payment..." : status === "starting" ? "Opening secure payment..." : label}
      </button>
      <div ref={statusRef} tabIndex={-1} aria-live="polite" className="outline-none">
        {status === "paid" && <Notice tone="success">Payment successful. Your PDF is ready.</Notice>}
        {status === "pending" && <Notice tone="warm">{message}</Notice>}
        {status === "error" && <Notice tone="error">{message}</Notice>}
      </div>
    </div>
  );
}
