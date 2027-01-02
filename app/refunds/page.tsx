import type { Metadata } from "next";
import Link from "next/link";
import TrustPage from "@/components/TrustPage";
import { legalName } from "@/lib/people";
import { supportEmail } from "@/lib/site";

export const metadata: Metadata = {
  title: "Refund, Cancellation and Delivery Policy",
  description: "How Breaking Books delivers purchased PDFs, and when refunds are given.",
  alternates: { canonical: "/refunds" },
};

// DRAFT for the owner's review: the time limits below are business decisions.
export default function RefundsPage() {
  return (
    <TrustPage eyebrow="Legal" title="Refund, Cancellation and Delivery Policy">
      <section>
        <h2>Who sells the books</h2>
        <p>Books on Breaking Books are sold by {legalName}. Payments are processed securely by Razorpay. We never see or store your card, UPI or bank details.</p>
      </section>
      <section>
        <h2>Delivery</h2>
        <p>Our books are sold as digital PDFs only. Nothing is shipped. After a successful payment, the PDF is available to download straight away on the book&apos;s page and at any time from <Link href="/books#my-books">My Books</Link> on the Books page when you&apos;re logged in.</p>
        <p>If your payment went through but the book is not in My Books within 24 hours, email <a href={`mailto:${supportEmail}`}>{supportEmail}</a> with your payment ID and we will give you access.</p>
      </section>
      <section>
        <h2>Cancellation</h2>
        <p>Because the PDF is delivered instantly, an order cannot be cancelled once the payment is successful. If a payment fails, no order is created; any amount debited for a failed payment is returned by your bank or Razorpay, usually within 5 to 7 working days.</p>
      </section>
      <section>
        <h2>Refunds</h2>
        <p>We give a full refund when:</p>
        <ul>
          <li>you were charged more than once for the same book, or</li>
          <li>you paid but could not get the PDF and we could not fix the problem within 3 working days of your email.</li>
        </ul>
        <p>As the PDF can be downloaded immediately, we do not give refunds for a change of mind. Please read the <Link href="/books">free preview</Link> before you buy.</p>
        <p>To ask for a refund, email <a href={`mailto:${supportEmail}`}>{supportEmail}</a> within 7 days of payment with your registered email and payment ID. Approved refunds go back to the original payment method, usually within 5 to 7 working days.</p>
      </section>
      <section>
        <h2>Contact</h2>
        <p>Questions about an order? <Link href="/contact">Contact us</Link> or email <a href={`mailto:${supportEmail}`}>{supportEmail}</a>.</p>
      </section>
    </TrustPage>
  );
}
