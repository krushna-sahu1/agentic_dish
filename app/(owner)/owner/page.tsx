import Link from "next/link";
import { ArrowRight, AudioLines, IndianRupee, Inbox, ReceiptText, Sparkles, Star, Timer, UtensilsCrossed } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { DashboardPage, PageHeader, Panel, StatCard, StatGrid } from "@/components/owner/Page";
import { OrdersTable } from "@/components/owner/OrdersTable";
import { RevenueChart } from "@/components/owner/RevenueChart";
import { AlertCard, Change } from "@/components/owner/OwnerCards";
import { DishImage } from "@/components/site/DishImage";
import { requireRole } from "@/lib/auth";
import { getLiveKpis, getRevenue, getTopItems } from "@/lib/agents/owner/analytics";
import { listAlerts, listOrders } from "@/lib/services/owner";
import { getMenu } from "@/lib/services/menu";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatINR, formatNumber } from "@/lib/format";
import { addDays, zonedDateString } from "@/lib/time";
import { cn } from "@/lib/utils";

export const metadata = { title: "Overview" };

const settled = <T,>(r: PromiseSettledResult<T>) => (r.status === "fulfilled" ? r.value : null);

function greetingFor(date: Date) {
  const h = Number(date.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", hour12: false }));
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default async function OwnerOverviewPage() {
  const user = await requireRole(["owner", "staff"]);
  const isOwner = user.role === "owner";
  const yesterday = addDays(zonedDateString(new Date()), -1);

  const [kpisR, revenueR, topR, recentR, summaryR, alertsR, menuR] = await Promise.allSettled([
    getLiveKpis(),
    isOwner ? getRevenue({ range: { preset: "last_7_days" }, granularity: "day" }) : Promise.resolve(null),
    getTopItems({ range: { preset: "last_7_days" }, limit: 5, order_by: isOwner ? "revenue" : "qty" }),
    listOrders({ limit: 8 }),
    isOwner ? createAdminClient().from("owner_alerts").select("title, data").eq("dedupe_key", `daily-summary-${yesterday}`).maybeSingle() : Promise.resolve(null),
    listAlerts({ unread_only: true, limit: 12 }),
    getMenu(),
  ]);
  const kpis = settled(kpisR);
  const revenue = settled(revenueR);
  const top = settled(topR);
  const recent = settled(recentR);
  // Things that need a person: not greetings, internal markers or ordinary new-order notices.
  const attention = (settled(alertsR) ?? []).filter((a) => a.severity !== "info").slice(0, 4);
  const summary = settled(summaryR)?.data as { title: string; data: { lines?: string[] } } | null | undefined;

  const photos = new Map((settled(menuR)?.items ?? []).map((i) => [i.id, i.image_url]));
  const firstName = user.profile?.full_name?.split(" ")[0];
  const maxTop = Math.max(1, ...(top?.items ?? []).map((i) => (isOwner ? i.revenue_paise : i.qty)));

  return (
    <DashboardPage>
      <PageHeader
        eyebrow={new Date().toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long" })}
        title={
          <>
            {greetingFor(new Date())}
            {firstName ? (
              <>
                , <span className="text-saffron">{firstName}</span>
              </>
            ) : null}
            .
          </>
        }
        description="Here’s how the kitchen is doing today."
        actions={
          <>
            <Link href="/owner/orders?view=board" className={buttonVariants({ variant: "outline" })}>
              Live board
            </Link>
            <Link href="/owner/assistant" className={buttonVariants({ variant: "iris" })}>
              <Sparkles /> Ask the assistant
            </Link>
          </>
        }
      />

      {summary && (
        <details className="group mb-6 rounded-[24px] border border-iris-line bg-iris-soft px-5 py-4 text-sm sm:px-6 sm:py-5" open>
          <summary className="flex cursor-pointer list-none items-center gap-3 font-semibold text-iris-ink [&::-webkit-details-marker]:hidden">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-iris text-iris-foreground">
              <Sparkles className="size-4" aria-hidden />
            </span>
            <span className="flex-1">{summary.title}</span>
            <span className="font-mono text-xs font-normal opacity-70 group-open:hidden">Show</span>
          </summary>
          <ul className="mt-3 list-disc space-y-1 pl-16 text-iris-ink/90 marker:text-iris/60">
            {(summary.data?.lines ?? []).map((l, i) => (
              <li key={i}>{l}</li>
            ))}
          </ul>
        </details>
      )}

      {/* Stat cards */}
      {kpis ? (
        <StatGrid className={isOwner ? "lg:grid-cols-4" : "lg:grid-cols-3"} data-testid="stat-cards">
          {isOwner && <StatCard label="Revenue today" value={formatINR(kpis.revenue_today_paise)} icon={IndianRupee} hint={kpis.orders_today ? `Avg ${formatINR(Math.round(kpis.revenue_today_paise / kpis.orders_today))} per order` : "No paid orders yet"} />}
          <StatCard label="Orders today" value={formatNumber(kpis.orders_today)} icon={ReceiptText} hint="Paid and in progress" />
          <StatCard
            label="Active orders"
            value={formatNumber(kpis.active_orders)}
            icon={Timer}
            highlight={kpis.new_orders_waiting > 0}
            hint={
              kpis.new_orders_waiting > 0 ? (
                <Link href="/owner/orders?view=board" className="font-medium text-saffron-ink hover:underline">
                  {kpis.new_orders_waiting} waiting to be accepted →
                </Link>
              ) : (
                "Nothing waiting"
              )
            }
          />
          <StatCard label="Avg rating" value={kpis.avg_rating_30d ? `${kpis.avg_rating_30d}` : "—"} icon={Star} hint="Last 30 days" />
        </StatGrid>
      ) : (
        <ErrorState title="Live numbers are unavailable" description="We couldn’t reach the database just now. The rest of the dashboard may still work — refresh in a moment." className="py-8" />
      )}

      {attention.length > 0 && (
        <Panel title="Needs attention" description="Unread alerts that need a person" className="mt-6 border-saffron/50">
          <div className="px-3 pb-3">
            <AlertCard alerts={attention as never} />
          </div>
        </Panel>
      )}

      <div className={cn("mt-6 grid gap-6", isOwner && "lg:grid-cols-[1.6fr_1fr]")}>
        {isOwner && (
          <Panel
            title="Revenue, last 7 days"
            description={
              revenue ? (
                <span className="inline-flex items-center gap-2">
                  {formatINR(revenue.totals.revenue_paise)} · {formatNumber(revenue.totals.orders)} orders · <Change value={revenue.previous.change_percent} /> vs previous 7 days
                </span>
              ) : undefined
            }
          >
            <div className="px-3 pb-5 sm:px-4">
              {revenue ? (
                revenue.series.some((s) => s.revenue_paise > 0) ? (
                  <RevenueChart
                    data={revenue.series.map((s) => ({
                      label: new Date(`${String(s.bucket).slice(0, 10)}T12:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", timeZone: "UTC" }),
                      revenue_paise: s.revenue_paise,
                      orders: s.orders,
                    }))}
                  />
                ) : (
                  <EmptyState title="No sales yet this week" description="Revenue will appear here as soon as orders are paid." className="mx-2 border-0 py-10" />
                )
              ) : (
                <ErrorState title="Couldn’t load revenue" description="The analytics service didn’t respond. Try refreshing." className="mx-2 py-10" />
              )}
            </div>
          </Panel>
        )}

        <Panel title="Top dishes" description={`Last 7 days · by ${isOwner ? "revenue" : "portions sold"}`} action={<Link href="/owner/menu" className="text-[13px] text-muted-foreground hover:text-foreground hover:underline">Menu →</Link>}>
          {top ? (
            top.items.length ? (
              <ol className="space-y-3.5 px-5 pb-6 pt-1 sm:px-6">
                {top.items.map((i, idx) => {
                  const v = isOwner ? i.revenue_paise : i.qty;
                  return (
                    <li key={i.menu_item_id} className="flex items-center gap-3.5">
                      <span className="relative size-11 shrink-0 overflow-hidden rounded-xl bg-muted">
                        <DishImage src={photos.get(i.menu_item_id) ?? null} fallbackHint={i.name} alt="" className="h-full" />
                        <span className="absolute left-1 top-1 flex size-4 items-center justify-center rounded bg-background/90 font-mono text-[10px] font-semibold">{idx + 1}</span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline gap-3 text-sm">
                          <span className="min-w-0 flex-1 truncate font-medium">{i.name}</span>
                          <span className="font-mono text-[13px] tabular-nums text-muted-foreground">{isOwner ? formatINR(i.revenue_paise) : `${formatNumber(i.qty)} sold`}</span>
                        </span>
                        <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
                          <span className="block h-full rounded-full bg-saffron" style={{ width: `${Math.max(4, (v / maxTop) * 100)}%` }} />
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <EmptyState icon={UtensilsCrossed} title="No sales yet" description="Your best sellers will show up here." className="mx-5 mb-5 py-8" />
            )
          ) : (
            <ErrorState title="Couldn’t load top dishes" className="mx-5 mb-5 py-8" />
          )}
        </Panel>
      </div>

      <Panel
        className="mt-6 overflow-hidden"
        title="Recent orders"
        description="The latest orders across every status"
        action={
          <Link href="/owner/orders" className={buttonVariants({ variant: "ghost", size: "sm" })}>
            All orders <ArrowRight />
          </Link>
        }
      >
        {recent ? (
          recent.orders.length ? (
            <OrdersTable orders={recent.orders} />
          ) : (
            <EmptyState icon={Inbox} title="No orders yet" description="New orders appear here the moment they’re paid." className="mx-5 mb-5" />
          )
        ) : (
          <ErrorState title="Couldn’t load orders" description="Please refresh the page in a moment." className="mx-5 mb-5" />
        )}
      </Panel>

      {/* Ask, don't dig */}
      <section aria-labelledby="ask-title" className="mt-6 flex flex-wrap items-end justify-between gap-8 rounded-[28px] bg-foreground px-6 py-10 text-background sm:px-10 sm:py-12">
        <div className="min-w-0">
          <h2 id="ask-title" className="font-display text-[2.4rem] leading-[0.95] sm:text-[3.25rem]">
            Ask, don&apos;t <span className="text-saffron">dig.</span>
          </h2>
          <ul className="mt-6 flex flex-wrap gap-2">
            {(isOwner
              ? ["How did we do this week?", "Which dishes are slow?", "Raise dosa prices by 5%"]
              : ["What's waiting in the kitchen?", "Mark Idli sold out", "Which orders are late?"]
            ).map((q) => (
              <li key={q} className="rounded-full border border-background/20 px-3.5 py-1.5 font-mono text-xs text-background/80">
                “{q}”
              </li>
            ))}
          </ul>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:min-w-[220px]">
          <Link href="/owner/assistant" className={buttonVariants({ variant: "iris", size: "lg" })}>
            <Sparkles /> Open the assistant
          </Link>
          {isOwner && (
            <Link href="/owner/jarvis" className={cn(buttonVariants({ size: "lg", variant: "ghost" }), "border border-background/25 text-background hover:bg-background/10 hover:text-background")}>
              <AudioLines /> Talk to Jarvis
            </Link>
          )}
        </div>
      </section>
    </DashboardPage>
  );
}
