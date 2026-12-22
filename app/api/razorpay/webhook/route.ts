import { NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/razorpay";
import { markOrderPaid, serviceClient } from "@/lib/orders";

export const dynamic = "force-dynamic";

/**
 * Razorpay webhook. Add it in Razorpay Dashboard -> Account & Settings -> Webhooks:
 *   URL:     https://www.breakingbooks.in/api/razorpay/webhook (with www: the bare domain redirects and webhooks do not follow redirects)
 *   Secret:  same value as RAZORPAY_WEBHOOK_SECRET
 *   Events:  order.paid, payment.failed
 * It makes sure a purchase is recorded even if the buyer closes the tab before
 * the checkout callback reaches the site.
 */
type WebhookBody = {
  event?: string;
  payload?: {
    payment?: { entity?: { id?: string; order_id?: string; amount?: number; status?: string } };
    order?: { entity?: { id?: string; amount_paid?: number; status?: string } };
  };
};

export async function POST(request: Request) {
  const raw = await request.text();
  if (!verifyWebhookSignature(raw, request.headers.get("x-razorpay-signature"))) {
    return NextResponse.json({ error: "invalid signature" }, { status: 400 });
  }

  let body: WebhookBody;
  try {
    body = JSON.parse(raw) as WebhookBody;
  } catch {
    return NextResponse.json({ error: "bad json" }, { status: 400 });
  }

  const db = serviceClient();
  if (!db) return NextResponse.json({ error: "not configured" }, { status: 500 });

  const payment = body.payload?.payment?.entity;
  const order = body.payload?.order?.entity;

  if (body.event === "order.paid" && order?.id && payment?.id && order.status === "paid") {
    const result = await markOrderPaid(db, order.id, payment.id, order.amount_paid ?? 0);
    // Unknown orders (for example from another app on the same account) are acknowledged and ignored.
    if (!result.ok && result.reason === "db-error") return NextResponse.json({ error: "retry" }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  if (body.event === "payment.failed" && payment?.order_id) {
    await db.from("book_orders").update({ status: "failed" }).eq("razorpay_order_id", payment.order_id).eq("status", "created");
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ ok: true, ignored: body.event ?? null });
}
