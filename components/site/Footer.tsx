import Link from "next/link";
import { BRAND } from "@/lib/business";
import { LogoMark } from "./Logo";

const LINKS: [string, string][] = [
  ["/menu", "Menu"],
  ["/reservations", "Book a table"],
  ["/about", "About"],
  ["/contact", "Contact"],
];

/** Quiet footer shared by every customer-facing page (same as the home page's). */
export function Footer() {
  return (
    <footer className="mx-auto mt-24 flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 border-t px-4 pb-10 pt-6 sm:px-6">
      <Link href="/" className="flex items-center gap-2.5" aria-label={`${BRAND.name} home`}>
        <LogoMark className="size-6" />
        <span className="font-mono text-xs text-muted-foreground">
          © {new Date().getFullYear()} {BRAND.name}
        </span>
      </Link>
      <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-muted-foreground">
        {LINKS.map(([href, label]) => (
          <Link key={href} href={href} className="hover:text-foreground">
            {label}
          </Link>
        ))}
      </nav>
    </footer>
  );
}
