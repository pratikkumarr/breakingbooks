import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getBook } from "@/lib/books";
import { BOOK_BUCKET, serviceClient } from "@/lib/orders";

export const dynamic = "force-dynamic";

/**
 * Paid PDF download. Checks on the server that the logged-in user has a paid
 * order for this book, then redirects to a signed link that expires in 60 seconds.
 * The bucket is private, so the file cannot be opened any other way.
 */
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const origin = new URL(request.url).origin;
  const book = getBook(slug);
  if (!book) return new NextResponse("Not found", { status: 404 });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.redirect(`${origin}/login?next=${encodeURIComponent(`/books/${slug}/buy`)}`, 303);
  }

  // Read with the user's own client: RLS only returns their orders.
  const { data: order } = await supabase
    .from("book_orders")
    .select("id, download_count")
    .eq("user_id", user.id)
    .eq("book_slug", slug)
    .eq("status", "paid")
    .order("paid_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (!order) return NextResponse.redirect(`${origin}/books/${slug}/buy`, 303);

  const db = serviceClient();
  if (!db) return new NextResponse("Downloads are not available right now.", { status: 503 });

  const { data: signed, error } = await db.storage
    .from(BOOK_BUCKET)
    .createSignedUrl(book.pdfFile, 60, { download: book.downloadName });
  if (error || !signed) {
    console.error("book download: signed URL failed", error);
    return new NextResponse("The file is not available right now. Please email us and we will send it to you.", { status: 503 });
  }

  await db
    .from("book_orders")
    .update({ download_count: (order.download_count ?? 0) + 1, last_download_at: new Date().toISOString() })
    .eq("id", order.id);

  const res = NextResponse.redirect(signed.signedUrl, 303);
  res.headers.set("Cache-Control", "no-store");
  return res;
}
