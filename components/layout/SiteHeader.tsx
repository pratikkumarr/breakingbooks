import { Logo } from "./Logo";
import { NavLinks } from "./NavLinks";
import { HeaderAuth } from "./HeaderAuth";

/** The shell is static (keeps public pages cacheable); the account area loads on the client. */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-cream">
      <nav aria-label="Main" className="mx-auto flex h-[4.25rem] w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4">
          <Logo />
          <NavLinks />
        </div>
        <HeaderAuth />
      </nav>
    </header>
  );
}
