import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { MenuBrowser } from "@/components/site/MenuBrowser";
import { AskAiButton } from "@/components/site/AskAiButton";
import { CouponFromLink } from "@/components/site/CouponFromLink";
import { DishImage } from "@/components/site/DishImage";
import { SpiceLevel, VegMark } from "@/components/site/Markers";
import { toCardItem } from "@/components/site/to-card";
import { BUSINESS } from "@/lib/business";
import { formatINR } from "@/lib/format";
import { getMenu, isOrderable, type MenuItemFull } from "@/lib/services/menu";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Menu", description: BUSINESS.menuDescription };

/** A photo tile in the hero: links to the dish, name and price over the image. */
function FeaturedDish({ item, large = false }: { item: MenuItemFull; large?: boolean }) {
  return (
    <Link
      href={`/menu/${item.slug}`}
      className={cn("group relative block overflow-hidden rounded-[24px] bg-muted", large ? "row-span-2 min-h-[320px]" : "min-h-[150px]")}
    >
      <DishImage
        src={item.image_url}
        fallbackHint={`${item.name} ${item.category_name}`}
        alt={item.name}
        priority
        className="absolute inset-0 h-full transition-transform duration-700 ease-out group-hover:scale-[1.04]"
      />
      <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" aria-hidden />
      {large && <span className="absolute left-4 top-4 rounded-full bg-background/95 px-3 py-1 text-xs font-medium text-foreground">Most ordered</span>}
      <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-white sm:p-5">
        <span className={cn("font-display leading-tight", large ? "text-[1.75rem]" : "text-lg")}>{item.name}</span>
        <span className="shrink-0 font-mono text-sm tabular-nums">{formatINR(item.price_paise)}</span>
      </span>
    </Link>
  );
}

export default async function MenuPage({ searchParams }: { searchParams: Promise<{ coupon?: string }> }) {
  const [menu, { coupon }] = await Promise.all([getMenu(), searchParams]);
  const featured = menu.items
    .filter((i) => i.tags.includes("bestseller") && isOrderable(i).ok)
    .sort((a, b) => (b.avg_rating ?? 0) - (a.avg_rating ?? 0))
    .slice(0, 3);

  return (
    <div className="pb-8">
      <CouponFromLink code={coupon} />

      {/* Hero */}
      <section className="grid items-center gap-10 pb-16 pt-10 sm:pt-14 lg:grid-cols-[1fr_1.05fr] lg:gap-14 lg:pb-24">
        <div>
          <p className="eyebrow">
            {menu.items.length} dishes · {menu.categories.length} sections · cooked to order
          </p>
          <h1 className="mt-5 text-balance font-display text-[3.2rem] leading-[0.92] sm:text-[4.75rem] lg:text-[5.25rem]">
            Crisp dosas. Odia <span className="text-saffron">comfort.</span>
          </h1>
          <p className="mt-6 max-w-lg text-pretty text-lg leading-relaxed text-muted-foreground">
            South Indian breakfasts and Bhubaneswar home cooking, made when you order. Add dishes yourself, or ask our host to put a meal together.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#dishes" className={buttonVariants({ size: "lg" })}>
              See every dish <ArrowDown aria-hidden />
            </a>
            <AskAiButton size="lg" prompt="What do you recommend today?" label="Ask our AI host" />
          </div>
          <p className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <VegMark veg /> Veg
            </span>
            <span className="inline-flex items-center gap-1.5">
              <VegMark veg={false} /> Non-veg
            </span>
            <span className="inline-flex items-center gap-1.5">
              <SpiceLevel level={3} /> Spice
            </span>
            <span>GST shown at checkout</span>
          </p>
        </div>

        {featured.length === 3 && (
          <div className="grid h-[420px] grid-cols-[1.35fr_1fr] grid-rows-2 gap-3 sm:h-[480px]">
            <FeaturedDish item={featured[0]} large />
            <FeaturedDish item={featured[1]} />
            <FeaturedDish item={featured[2]} />
          </div>
        )}
      </section>

      <div id="dishes" className="scroll-mt-20">
        <MenuBrowser categories={menu.categories.map((c) => ({ slug: c.slug, name: c.name }))} items={menu.items.map(toCardItem)} />
      </div>

      {/* Closing */}
      <section aria-labelledby="menu-cta" className="pt-24">
        <div className="flex flex-wrap items-end justify-between gap-10 rounded-[32px] bg-foreground px-7 py-14 text-background sm:px-14 sm:py-16">
          <div>
            <h2 id="menu-cta" className="max-w-2xl font-display text-[2.6rem] leading-[0.95] sm:text-[4rem]">
              Can&apos;t decide?
              <br />
              <span className="text-saffron">Just ask.</span>
            </h2>
            <p className="mt-5 max-w-md text-background/70">Tell our host who&apos;s eating, your budget and how spicy you like it. It builds the order, and you check it before you pay.</p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:min-w-[240px]">
            <AskAiButton size="lg" variant="iris" prompt="Suggest a meal for two under ₹500" label="Plan a meal with AI" />
            <Link href="/reservations" className={cn(buttonVariants({ size: "lg", variant: "ghost" }), "border border-background/25 text-background hover:bg-background/10 hover:text-background")}>
              Book a table <ArrowRight aria-hidden />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
