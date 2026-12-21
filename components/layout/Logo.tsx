import Link from "next/link";

export function Logo({ size = "md" }: { size?: "md" | "lg" }) {
  const mark = size === "lg" ? "h-12 w-12" : "h-10 w-10";
  return (
    <Link href="/" className="inline-flex min-h-11 items-center gap-2.5 rounded-full pr-2 text-ink no-underline">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo-96.webp" alt="" width={48} height={48} className={`${mark} shrink-0 rounded-full ring-2 ring-marigold`} />
      <span className={`font-display font-semibold tracking-tight ${size === "lg" ? "text-2xl" : "text-xl"}`}>Breaking Books</span>
    </Link>
  );
}
