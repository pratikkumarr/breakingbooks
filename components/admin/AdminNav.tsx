"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, LayoutDashboard, Users } from "lucide-react";

const links = [
  { href: "/admin", label: "Overview", exact: true, Icon: LayoutDashboard },
  { href: "/admin/courses", label: "Courses", Icon: BookOpen },
  { href: "/admin/users", label: "Users", Icon: Users },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin">
      <ul className="flex gap-2 overflow-x-auto md:flex-col">
        {links.map(({ href, label, exact, Icon }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} aria-current={active ? "page" : undefined}
                className={`flex min-h-11 items-center gap-3 whitespace-nowrap rounded-xl px-3 font-semibold no-underline ${active ? "bg-brand text-on-brand" : "text-ink hover:bg-sand"}`}>
                <Icon aria-hidden="true" size={18} /> {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
