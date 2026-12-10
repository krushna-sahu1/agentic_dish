"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu as MenuIcon, X } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Logo } from "@/components/site/Logo";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { BRAND } from "@/lib/business";
import { cn } from "@/lib/utils";

const LINKS = [
  ["#product", "Product"],
  ["#safety", "Safety"],
  ["/menu", "Guest demo"],
] as const;

/** Home page nav: transparent at the top, a frosted bar once you scroll. */
export function HomeNav({ dashboardHref, signedIn }: { dashboardHref: string; signedIn: boolean }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-[background-color,border-color] duration-300",
        scrolled || open ? "border-border bg-background/85 backdrop-blur-xl" : "border-transparent bg-background/0",
      )}
    >
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-[1200px] items-center gap-3 px-4 sm:h-[72px] sm:px-6">
        <Link href="/" aria-label={`${BRAND.name} home`}>
          <Logo markClassName="size-7 sm:size-8" />
        </Link>
        <div className="ml-6 hidden items-center gap-1 md:flex">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} className="rounded-full px-3.5 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
              {label}
            </Link>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <ThemeToggle />
          {!signedIn && (
            <Link href="/login" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "hidden sm:inline-flex")}>
              Log in
            </Link>
          )}
          <Link href={dashboardHref} className={buttonVariants({ size: "sm" })}>
            {signedIn ? "Open dashboard" : "Get started"}
          </Link>
          <button
            type="button"
            className="flex size-11 items-center justify-center rounded-xl md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" /> : <MenuIcon className="size-5" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="fixed inset-x-0 bottom-0 top-16 z-40 flex animate-fade flex-col bg-background px-6 pt-2 md:hidden">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)} className="border-b py-4 font-display text-3xl">
              {label}
            </Link>
          ))}
          {!signedIn && (
            <Link href="/login" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "mt-8")}>
              Log in
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
