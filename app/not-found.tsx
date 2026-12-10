import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Logo } from "@/components/site/Logo";

export default function NotFound() {
  return (
    <main id="main" className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <Link href="/" aria-label="Home">
        <Logo />
      </Link>
      <p className="eyebrow mt-20">Error 404</p>
      <h1 className="mt-5 max-w-2xl text-balance font-display text-[3.2rem] leading-[0.92] sm:text-[4.75rem]">
        This page isn&apos;t <span className="text-saffron">on the menu.</span>
      </h1>
      <p className="mt-5 max-w-sm text-lg text-muted-foreground">The link may be broken or the page may have moved.</p>
      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <Link href="/" className={buttonVariants({ size: "lg" })}>
          Back home
        </Link>
        <Link href="/menu" className={buttonVariants({ variant: "outline", size: "lg" })}>
          Browse the menu
        </Link>
      </div>
    </main>
  );
}
