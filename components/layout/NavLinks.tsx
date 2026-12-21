"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { primaryNav, isActivePath } from "@/lib/navigation";

export function NavLinks() {
  const pathname = usePathname();
  return (
    <ul className="hidden items-center gap-1 lg:flex">
      {primaryNav.map((item) => {
        const active = isActivePath(pathname, item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`inline-flex min-h-11 items-center rounded-full px-4 text-[0.9375rem] font-semibold no-underline ${active ? "bg-mint text-brand-deep" : "text-ink hover:bg-sand"}`}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
