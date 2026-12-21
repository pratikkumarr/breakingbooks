import { createClient as createSupabaseClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Book } from "@/lib/books";

/**
 * Book orders. SERVER ONLY.
 * Writes to public.book_orders always use the service role (RLS has no write policies).
 */

export const BOOK_BUCKET = "book-files";

/** Service-role client. Unlike utils/supabase/admin.ts this never falls back to the user's client. */
export function serviceClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createSupabaseClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

export type OfferState = {
  /** Price in rupees for the next buyer, or null when no price is set (sold out). */
  price: number | null;
  launch: boolean;
  sold: number;
  /** Launch copies left, or null if not limited. */
  left: number | null;
};

/** Works out the current price from the launch offer and the number of paid orders. */
export async function getOfferState(db: SupabaseClient, book: Book): Promise<OfferState> {
  const { count, error } = await db
    .from("book_orders")
    .select("id", { count: "exact", head: true })
    .eq("book_slug", book.slug)
    .eq("status", "paid");
  if (error) throw error;
  const sold = count ?? 0;
  const { price, regularPrice, limit } = book.pdfOffer;
  if (sold < limit) return { price, launch: true, sold, left: limit - sold };
  return { price: regularPrice, launch: false, sold, left: 0 };
}

/**
 * Marks an order paid once. Checks that Razorpay received the full amount.
 * Safe to call from both the checkout callback and the webhook.
 */
export async function markOrderPaid(db: SupabaseClient, razorpayOrderId: string, paymentId: string, amountPaid: number) {
  const { data: order } = await db
    .from("book_orders")
    .select("id, amount, status")
    .eq("razorpay_order_id", razorpayOrderId)
    .maybeSingle();
  if (!order) return { ok: false as const, reason: "unknown-order" };
  if (order.status === "paid") return { ok: true as const };
  if (amountPaid < order.amount) return { ok: false as const, reason: "amount-mismatch" };
  const { error } = await db
    .from("book_orders")
    .update({ status: "paid", razorpay_payment_id: paymentId, paid_at: new Date().toISOString() })
    .eq("id", order.id)
    .neq("status", "paid");
  if (error) return { ok: false as const, reason: "db-error" };
  return { ok: true as const };
}

/** Paid book slugs for a user, read with the user's own (RLS) client. */
export async function getOwnedBookSlugs(db: SupabaseClient, userId: string) {
  const { data, error } = await db.from("book_orders").select("book_slug, paid_at").eq("user_id", userId).eq("status", "paid");
  if (error) return new Map<string, string | null>();
  return new Map(data.map((o) => [o.book_slug as string, o.paid_at as string | null]));
}
