import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calculator, Lock, MailCheck, ScrollText, ShieldAlert, ShieldCheck } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { HeroJarvis } from "@/components/home/HeroJarvis";
import { HomeNav } from "@/components/home/HomeNav";
import { ProductTiles } from "@/components/home/ProductTiles";
import { LogoMark } from "@/components/site/Logo";
import { getSessionUser } from "@/lib/auth";
import { BRAND } from "@/lib/business";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: `${BRAND.name} — Run your restaurant by talking to it` },
  description:
    "An AI operator for restaurants: a guest agent that takes orders and bookings, and an owner assistant that answers with live numbers and changes nothing without your Confirm.",
};

const wrap = "mx-auto max-w-[1200px] px-4 sm:px-6";
const h2 = "mt-4 max-w-3xl text-balance font-display text-[2.6rem] leading-[0.98] sm:text-[3.75rem]";

const STEPS = [
  ["You ask", "Typed or spoken, in plain language.", "chat · voice"],
  ["A typed tool", "The model can only call tools with strict schemas. Never raw SQL.", "schema-checked"],
  ["A role check", "Owners, staff and guests each reach only what they should.", "guard · RLS"],
  ["Your click", "Every change shows before → after and waits for Confirm.", "human-in-the-loop"],
  ["On the record", "Each call is logged: who asked, what changed, when.", "audit log"],
] as const;

const GUARANTEES = [
  [Lock, "The AI never pays", "It prepares checkout; only a person presses Pay. A database rule blocks every other way to mark an order paid."],
  [Calculator, "Prices come from the server", "Totals, discounts and tax come from one server function, never from the model's maths."],
  [ShieldCheck, "Roles are enforced", "Staff run the kitchen. Revenue, prices and refunds stay with the owner."],
  [ScrollText, "Everything is logged", "Ask “what changed today?” and get the full list."],
  [MailCheck, "Opt-in email only", "Campaigns reach only guests who asked for offers, with one-click unsubscribe."],
  [ShieldAlert, "Customer text stays data", "Reviews and order notes are never read as instructions."],
] as const;

export default async function HomePage() {
  const user = await getSessionUser().catch(() => null);
  const isTeam = user?.role === "owner" || user?.role === "staff";
  const dashboardHref = isTeam ? "/owner" : user ? "/menu" : "/login?next=/owner";

  return (
    <div className="bg-background">
      <HomeNav dashboardHref={dashboardHref} signedIn={!!user} />

      {/* Hero */}
      <section className={cn(wrap, "grid items-center gap-12 pb-24 pt-12 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:pb-32 lg:pt-20")}>
        <div>
          <p className="eyebrow">AI operator for restaurants</p>
          <h1 className="mt-5 text-balance font-display text-[3.4rem] leading-[0.92] sm:text-[5rem] lg:text-[5.75rem]">
            Run your restaurant by <span className="text-saffron">talking</span> to it.
          </h1>
          <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground sm:text-xl">
            A host that takes your guests&apos; orders, and an assistant that answers your questions with live numbers. Neither changes anything until you confirm.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href={dashboardHref} className={buttonVariants({ size: "lg" })}>
              Open the dashboard <ArrowRight aria-hidden />
            </Link>
            <Link href="/menu" className={buttonVariants({ variant: "outline", size: "lg" })}>
              Order as a guest
            </Link>
          </div>
        </div>
        <HeroJarvis />
      </section>

      {/* Product */}
      <section id="product" aria-labelledby="product-title" className={cn(wrap, "scroll-mt-24 border-t pt-24 lg:pt-32")}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Product</p>
            <h2 id="product-title" className={h2}>
              Two agents. One kitchen.
            </h2>
          </div>
          <p className="max-w-sm text-[17px] leading-relaxed text-muted-foreground">One looks after your guests. The other works for you, in chat or by voice.</p>
        </div>
        <div className="mt-12">
          <ProductTiles />
        </div>
      </section>

      {/* Safety */}
      <section id="safety" aria-labelledby="safety-title" className={cn(wrap, "scroll-mt-24 pt-24 lg:pt-36")}>
        <p className="eyebrow">Safety</p>
        <h2 id="safety-title" className={h2}>
          Smart enough to act. Built to ask first.
        </h2>

        <div className="mt-12 grid items-start gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <ol className="border-b">
            {STEPS.map(([t, b, tag], i) => (
              <li key={t} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 border-t py-5 sm:grid-cols-[3rem_minmax(0,1fr)_auto] sm:items-baseline">
                <span className="font-mono text-sm text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="block text-lg font-semibold tracking-[-0.01em]">{t}</span>
                  <span className="mt-1 block text-[15px] leading-relaxed text-muted-foreground">{b}</span>
                </span>
                <span className="col-start-2 mt-2 font-mono text-xs text-muted-foreground sm:col-start-3 sm:mt-0">{tag}</span>
              </li>
            ))}
          </ol>

          {/* The Confirm card: what every change looks like */}
          <div className="lg:sticky lg:top-28">
            <p className="agent-trace">→ update_menu_item(masala-dosa) · waiting for you</p>
            <div className="mt-3 rounded-[24px] border-[1.5px] border-foreground bg-card p-6 sm:p-7">
              <p className="eyebrow !text-saffron-ink">Change · needs your OK</p>
              <p className="mt-3 font-display text-[1.75rem] leading-tight">Raise Masala Dosa to ₹130</p>
              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-muted px-4 py-3.5">
                  <p className="eyebrow">Before</p>
                  <p className="mt-1.5 font-display text-2xl tabular-nums">₹120</p>
                </div>
                <div className="rounded-xl bg-saffron-soft px-4 py-3.5">
                  <p className="eyebrow !text-saffron-ink">After</p>
                  <p className="mt-1.5 font-display text-2xl tabular-nums">₹130</p>
                </div>
              </div>
              <div className="mt-5 flex gap-2" aria-hidden>
                <span className={buttonVariants()}>Confirm</span>
                <span className={buttonVariants({ variant: "outline" })}>Edit</span>
                <span className={buttonVariants({ variant: "ghost" })}>Cancel</span>
              </div>
            </div>
          </div>
        </div>

        <ul className="mt-16 grid gap-px overflow-hidden rounded-[24px] border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {GUARANTEES.map(([Icon, t, b]) => (
            <li key={t} className="bg-card p-6 sm:p-7">
              <Icon className="size-5 text-foreground" aria-hidden />
              <p className="mt-4 text-[17px] font-semibold tracking-[-0.01em]">{t}</p>
              <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">{b}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Closing */}
      <section aria-labelledby="cta-title" className={cn(wrap, "pb-8 pt-24 lg:pt-36")}>
        <div className="flex flex-wrap items-end justify-between gap-10 rounded-[32px] bg-foreground px-7 py-14 text-background sm:px-14 sm:py-20">
          <h2 id="cta-title" className="max-w-3xl font-display text-[3rem] leading-[0.92] sm:text-[5.5rem]">
            Stop clicking.
            <br />
            Start <span className="text-saffron">asking.</span>
          </h2>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:min-w-[240px]">
            <Link href={dashboardHref} className={cn(buttonVariants({ size: "lg" }), "bg-background text-foreground hover:bg-background/90")}>
              Open the dashboard <ArrowRight aria-hidden />
            </Link>
            <Link href="/menu" className={cn(buttonVariants({ size: "lg", variant: "ghost" }), "border border-background/25 text-background hover:bg-background/10 hover:text-background")}>
              Order as a guest
            </Link>
          </div>
        </div>
      </section>

      <footer className={cn(wrap, "flex flex-wrap items-center justify-between gap-4 pb-10 pt-6")}>
        <span className="flex items-center gap-2.5">
          <LogoMark className="size-6" />
          <span className="font-mono text-xs text-muted-foreground">
            © {new Date().getFullYear()} {BRAND.name}
          </span>
        </span>
        <nav aria-label="Footer" className="flex gap-5 text-[13px] text-muted-foreground">
          <Link href="/login" className="hover:text-foreground">
            Log in
          </Link>
          <Link href="/menu" className="hover:text-foreground">
            Guest site
          </Link>
          <Link href="/contact" className="hover:text-foreground">
            Contact
          </Link>
        </nav>
      </footer>
    </div>
  );
}
