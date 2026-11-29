import type { Metadata } from "next";
import Link from "next/link";
import TrustPage, { trustLink } from "@/components/TrustPage";
import { youtubeChannel } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Us",
  description: "About Breaking Books, an independent learning site for CBSE students in Classes 9–12.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <TrustPage title="About Breaking Books">
      <p>Breaking Books is an independent educational platform created by Pratik Kumar for students in Classes 9–12. It focuses on CBSE Information Technology (402 and 802) and Artificial Intelligence (417 and 843).</p>
      <section>
        <h2>How to use Breaking Books</h2>
        <p>Browse courses by class and subject, open a lesson to find its video, and download study resources where available. Public lessons are free to browse. An account lets you enroll in courses and keep track of the lessons you finish.</p>
        <p>Our goal is to make classroom topics easier to learn and revise, whether you are meeting a topic for the first time or returning to it before an exam.</p>
      </section>
      <section>
        <h2>Find lessons and get in touch</h2>
        <p><Link className={trustLink} href="/courses">Browse courses</Link>, visit the <a className={trustLink} href={youtubeChannel}>Breaking Books YouTube channel</a> or <Link className={trustLink} href="/contact">contact us</Link> to report an error or suggest a topic.</p>
      </section>
    </TrustPage>
  );
}
