export type NavItem = { href: string; label: string; note?: string };

export const primaryNav: NavItem[] = [
  { href: "/courses", label: "Courses" },
  { href: "/practice", label: "Practice" },
  { href: "/books", label: "Books" },
  { href: "/about", label: "About" },
];

/** "My Books" (top of /books) lists purchased books with downloads (paid orders, checked on the server). */
export const accountNav: NavItem[] = [
  { href: "/dashboard", label: "My dashboard" },
  { href: "/books#my-books", label: "My Books" },
  { href: "/dashboard/profile", label: "Profile" },
];

export function isActivePath(pathname: string, href: string) {
  const path = href.split("#")[0];
  if (path === "/") return pathname === "/";
  return pathname === path || pathname.startsWith(`${path}/`);
}
