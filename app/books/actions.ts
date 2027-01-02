"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";
import { getBook } from "@/lib/books";
import { legalName } from "@/lib/people";
import { getOfferState, getOwnedBookSlugs, markOrderPaid, serviceClient } from "@/lib/orders";
import {
  createRazorpayOrder,
  fetchRazorpayOrder,
  razorpayConfigured,
  razorpayKeyId,
  verifyPaymentSignature,
} from "@/lib/razorpay";

export type CheckoutStart =
  | {
      ok: true;
      keyId: string;
      orderId: string;
      amount: number;
      currency: string;
      merchantName: string;
      description: string;
      prefill: { email: string; name: string };
    }
  | { ok: false; error: "login" | "owned" | "sold-out" | "unavailable" | "failed" };

/** Step 1: create a Razorpay order for the logged-in user. The price is decided here, never by the browser. */
export async function startCheckout(slug: string): Promise<CheckoutStart> {
  const book = getBook(slug);
  if (!book) return { ok: false, error: "unavailable" };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "login" };

  const db = serviceClient();
  if (!db || !razorpayConfigured()) return { ok: false, error: "unavailable" };

  try {
    const owned = await getOwnedBookSlugs(supabase, user.id);
    if (owned.has(book.slug)) return { ok: false, error: "owned" };

    const offer = await getOfferState(db, book);
    if (offer.price == null) return { ok: false, error: "sold-out" };

    const amount = offer.price * 100;
    const receipt = `bb_${randomUUID().replace(/-/g, "").slice(0, 20)}`;
    const order = await createRazorpayOrder({ amount, receipt, notes: { book_slug: book.slug, user_id: user.id } });

    const { error } = await db.from("book_orders").insert({
      user_id: user.id,
      email: user.email ?? null,
      book_slug: book.slug,
      amount,
      currency: order.currency,
      razorpay_order_id: order.id,
    });
    if (error) throw error;

    const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle();

    return {
      ok: true,
      keyId: razorpayKeyId(),
      orderId: order.id,
      amount,
      currency: order.currency,
      merchantName: `Breaking Books (${legalName})`,
      description: `${book.subjectShort} ${book.subjectCode} ${book.shortName}: PDF`,
      prefill: { email: user.email ?? "", name: profile?.full_name ?? "" },
    };
  } catch (err) {
    console.error("startCheckout failed", err);
    return { ok: false, error: "failed" };
  }
}

export type CheckoutConfirm = { ok: true; status: "paid" | "pending" } | { ok: false; error: "login" | "invalid" | "failed" };

/**
 * Step 2: called by the browser after Razorpay Checkout succeeds.
 * The signature proves the response came from Razorpay; the order is then
 * re-read from Razorpay to confirm the money was captured.
 * The webhook (app/api/razorpay/webhook) does the same thing if the tab is closed early.
 */
export async function confirmPayment(input: { orderId: string; paymentId: string; signature: string }): Promise<CheckoutConfirm> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "login" };

  if (!verifyPaymentSignature(input.orderId, input.paymentId, input.signature)) return { ok: false, error: "invalid" };

  const db = serviceClient();
  if (!db) return { ok: false, error: "failed" };

  const { data: row } = await db.from("book_orders").select("user_id, book_slug").eq("razorpay_order_id", input.orderId).maybeSingle();
  if (!row || row.user_id !== user.id) return { ok: false, error: "invalid" };

  try {
    const order = await fetchRazorpayOrder(input.orderId);
    if (order.status !== "paid") return { ok: true, status: "pending" };
    const result = await markOrderPaid(db, input.orderId, input.paymentId, order.amount_paid);
    if (!result.ok) return { ok: false, error: "failed" };
    revalidatePath("/dashboard");
    revalidatePath("/books");
    revalidatePath(`/books/${row.book_slug}`);
    return { ok: true, status: "paid" };
  } catch (err) {
    console.error("confirmPayment failed", err);
    return { ok: false, error: "failed" };
  }
}
