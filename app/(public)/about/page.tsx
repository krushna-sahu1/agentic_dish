import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { AskAiButton } from "@/components/site/AskAiButton";
import { BRAND, BUSINESS } from "@/lib/business";

export const metadata: Metadata = { title: "About us" };

const PHOTOS = [
  ["/dishes/photos/masala-dosa.webp", "Masala dosa with chutneys"],
  ["/dishes/photos/kerala-fish-curry.webp", "Kerala fish curry"],
  ["/dishes/photos/filter-coffee.webp", "Filter coffee in a dabara"],
] as const;

const PROMISES = [
  ["Made fresh daily", "Batter ground every night, curries cooked the same day. Less oil, milder or spicier on request."],
  ["Allergens on every dish", "Each dish lists the eight major allergens, and the host checks them against your profile."],
  ["You always pay yourself", "The host can fill your cart, but only you press Pay, on Razorpay's secure checkout."],
] as const;

export default function AboutPage() {
  return (
    <div className="pb-8 pt-10 sm:pt-14">
      <p className="eyebrow">About {BRAND.name}</p>
      <h1 className="mt-5 max-w-4xl text-balance font-display text-[3.2rem] leading-[0.92] sm:text-[4.75rem] lg:text-[5.25rem]">
        Batter ground <span className="text-saffron">every night.</span>
      </h1>
      <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground sm:text-xl">{BUSINESS.story}</p>

      <div className="mt-14 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {PHOTOS.map(([src, alt], i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={src} src={src} alt={alt} width={960} height={720} className={`aspect-[4/3] w-full rounded-[24px] object-cover ${i === 2 ? "hidden sm:block" : ""}`} />
        ))}
      </div>

      <ul className="mt-16 grid gap-px overflow-hidden rounded-[24px] border bg-border sm:grid-cols-3">
        {PROMISES.map(([t, b], i) => (
          <li key={t} className="bg-card p-6 sm:p-7">
            <span className="font-mono text-sm text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
            <p className="mt-4 text-[17px] font-semibold tracking-[-0.01em]">{t}</p>
            <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">{b}</p>
          </li>
        ))}
      </ul>

      <div className="mt-12 flex flex-wrap gap-3">
        <Link href="/menu" className={buttonVariants({ size: "lg" })}>
          See the menu <ArrowRight aria-hidden />
        </Link>
        <AskAiButton size="lg" prompt={BUSINESS.aboutPrompt.message} label={BUSINESS.aboutPrompt.label} />
      </div>
    </div>
  );
}
