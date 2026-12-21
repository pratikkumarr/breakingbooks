export type NavItem = { href: string; label: string; note?: string };

export const primaryNav: NavItem[] = [
  { href: "/courses", label: "Courses" },
  { href: "/practice", label: "Practice" },
  { href: "/books", label: "Books" },
  { href: "/about", label: "About" },
];

/** "My Library" is reserved for the paid book reader (see PROJECT.md). */
export const accountNav: NavItem[] = [
  { href: "/dashboard", label: "My dashboard" },
  { href: "/dashboard#my-library", label: "My Library", note: "Soon" },
  { href: "/dashboard/profile", label: "Profile" },
];

export function isActivePath(pathname: string, href: string) {
  const path = href.split("#")[0];
  if (path === "/") return pathname === "/";
  return pathname === path || pathname.startsWith(`${path}/`);
}
