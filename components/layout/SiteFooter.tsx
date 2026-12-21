import Link from "next/link";
import { youtubeChannel } from "@/lib/site";
import { legalName } from "@/lib/people";

const columns = [
  { heading: "Study", links: [{ href: "/courses", label: "All courses" }, { href: "/practice", label: "Practice quizzes" }, { href: "/books", label: "Books" }, { href: "/dashboard", label: "My dashboard" }] },
  { heading: "Breaking Books", links: [{ href: "/about", label: "About" }, { href: "/contact", label: "Contact" }] },
  { heading: "Legal", links: [{ href: "/privacy", label: "Privacy policy" }, { href: "/terms", label: "Terms of use" }, { href: "/refunds", label: "Refunds and delivery" }, { href: "/disclaimer", label: "Disclaimer" }, { href: "/privacy-settings", label: "Privacy settings" }] },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-brand-deep text-[#E4F1E6]">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-x-6 gap-y-10 px-4 py-14 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr_1fr] lg:px-8">
        <div className="col-span-2 max-w-sm md:col-span-1">
          <p className="font-display text-2xl font-semibold text-white">Breaking Books</p>
          <p className="mt-3 text-[0.9375rem] leading-relaxed text-[#CFE3D3]">
            Free notes, video lessons and quizzes for CBSE Information Technology, Artificial Intelligence, Informatics Practices and Computer Science, Classes 9 to 12.
          </p>
          <a href={youtubeChannel} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-marigold px-5 font-semibold text-ink no-underline hover:brightness-95">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .6 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .4-4.8 31 31 0 0 0-.4-4.8zM9.7 15.1V8.9l5.8 3.1z" /></svg>
            Watch on YouTube<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
        {columns.map((col) => (
          <nav key={col.heading} aria-label={col.heading}>
            <h2 className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-marigold">{col.heading}</h2>
            <ul className="mt-3">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="inline-flex min-h-11 items-center text-[0.9375rem] text-[#E4F1E6] underline-offset-4 hover:text-white hover:underline md:min-h-9">{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto w-full max-w-7xl px-4 py-5 text-sm text-[#CFE3D3] sm:px-6 lg:px-8">
          &copy; {new Date().getFullYear()} {legalName}. Breaking Books. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
