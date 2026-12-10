import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { AskAiButton } from "@/components/site/AskAiButton";
import { getSettings } from "@/lib/services/settings";
import { formatINR } from "@/lib/format";

export const metadata: Metadata = { title: "Contact" };

const DAYS: [string, string][] = [
  ["mon", "Monday"],
  ["tue", "Tuesday"],
  ["wed", "Wednesday"],
  ["thu", "Thursday"],
  ["fri", "Friday"],
  ["sat", "Saturday"],
  ["sun", "Sunday"],
];

const hoursText = (slots: { open: string; close: string }[] | undefined) => (slots?.length ? slots.map((s) => `${s.open}–${s.close}`).join(", ") : "Closed");

export default async function ContactPage() {
  const s = await getSettings();
  const details: [string, React.ReactNode][] = [
    ["Address", s.address],
    ["Phone", s.phone ? <a className="hover:underline" href={`tel:${s.phone.replace(/\s/g, "")}`}>{s.phone}</a> : "—"],
    ["Email", s.email ? <a className="hover:underline" href={`mailto:${s.email}`}>{s.email}</a> : "—"],
    ["Delivery", `Within ${s.delivery_radius_km} km · free above ${formatINR(s.free_delivery_above_paise)} · minimum ${formatINR(s.min_order_paise)}`],
  ];

  return (
    <div className="pb-8 pt-10 sm:pt-14">
      <p className="eyebrow">Contact</p>
      <h1 className="mt-5 max-w-3xl text-balance font-display text-[3.2rem] leading-[0.92] sm:text-[4.75rem]">
        Come by, or <span className="text-saffron">call.</span>
      </h1>
      <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground">Questions about an order, a big group or an allergy? We&apos;re a phone call away, or ask our host any time.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/reservations" className={buttonVariants({ size: "lg" })}>
          Book a table <ArrowRight aria-hidden />
        </Link>
        <AskAiButton size="lg" label="Ask our AI host" />
      </div>

      <div className="mt-16 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <dl className="grid gap-px overflow-hidden rounded-[24px] border bg-border sm:grid-cols-2">
          {details.map(([k, v]) => (
            <div key={k} className="bg-card p-6 sm:p-7">
              <dt className="eyebrow">{k}</dt>
              <dd className="mt-3 text-[17px] leading-relaxed">{v}</dd>
            </div>
          ))}
        </dl>

        <section aria-labelledby="hours" className="rounded-[24px] border bg-card p-6 sm:p-7">
          <h2 id="hours" className="font-display text-[1.6rem] leading-tight">
            Opening hours
          </h2>
          <dl className="mt-5 divide-y">
            {DAYS.map(([k, label]) => (
              <div key={k} className="flex items-baseline justify-between gap-4 py-2.5 text-sm">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-mono tabular-nums">{hoursText(s.opening_hours[k])}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
