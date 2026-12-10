import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DishImage } from "@/components/site/DishImage";
import { Accent, PageIntro } from "@/components/site/PageIntro";
import { OrderTracker } from "@/components/site/OrderTracker";
import { ReorderButton } from "@/components/site/ReorderButton";
import { ReviewForm } from "@/components/site/ReviewForm";
import { requireUser } from "@/lib/auth";
import { getOrderForUser } from "@/lib/services/orders";
import { getMenu } from "@/lib/services/menu";
import { ServiceError } from "@/lib/services/errors";
import { formatINR } from "@/lib/format";
import { formatDateTime } from "@/lib/time";

export const metadata: Metadata = { title: "Order details" };
export const dynamic = "force-dynamic";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  let d;
  try {
    d = await getOrderForUser(user.userId, id);
  } catch (e) {
    if (e instanceof ServiceError) notFound();
    throw e;
  }
  const o = d.order;
  const menu = await getMenu();
  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-10 pt-10 sm:pt-14">
      <PageIntro
        className="!mb-8"
        eyebrow={`${o.order_number} · ${formatDateTime(o.created_at)}`}
        title={
          <>
            Order <Accent>#{o.order_number.split("-").pop()}</Accent>
          </>
        }
        actions={<ReorderButton orderId={o.id} />}
      />
      <OrderTracker orderId={o.id} orderType={o.order_type} initialStatus={o.status} initialEta={o.estimated_ready_at} initialEvents={d.events.map((e) => ({ status: e.status, at: e.created_at, note: e.note }))} />
      <section className="rounded-[24px] border bg-card p-6 sm:p-7">
        <h2 className="mb-3 font-display text-[1.6rem] leading-tight">Items</h2>
        <ul className="divide-y text-[15px]">
          {d.items.map((i) => (
            <li key={i.id} className="flex items-center gap-3.5 py-3">
              <DishImage src={(i.menu_item_id && menu.byId.get(i.menu_item_id)?.image_url) || null} fallbackHint={i.name_snapshot} alt="" className="size-12 shrink-0 rounded-[14px]" />
              <span className="min-w-0 flex-1">
                {i.qty} × {i.name_snapshot}
                {(i.variant_snapshot || i.addons_snapshot?.length || i.special_instructions) && (
                  <span className="block text-xs text-muted-foreground">{[i.variant_snapshot?.name, ...(i.addons_snapshot ?? []).map((a) => `+ ${a.name}`), i.special_instructions].filter(Boolean).join(" · ")}</span>
                )}
              </span>
              <span className="tabular-nums">{formatINR(i.line_total_paise)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-1.5 border-t pt-4 text-sm">
          {[
            ["Subtotal", o.subtotal_paise],
            ["Discount", -o.discount_paise],
            ["Packaging", o.packaging_fee_paise],
            ["Delivery", o.delivery_fee_paise],
            ["GST", o.tax_paise],
            ["Tip", o.tip_paise],
          ]
            .filter(([, v]) => v !== 0)
            .map(([k, v]) => (
              <div key={k as string} className="flex justify-between">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="tabular-nums">{(v as number) < 0 ? `−${formatINR(-(v as number))}` : formatINR(v as number)}</dd>
              </div>
            ))}
          <div className="flex items-baseline justify-between pt-2"><dt className="font-semibold">Total</dt><dd className="font-display text-3xl tabular-nums">{formatINR(o.total_paise)}</dd></div>
        </dl>
      </section>
      {d.can_review && <ReviewForm orderId={o.id} items={d.items.filter((i) => i.menu_item_id).map((i) => ({ id: i.menu_item_id!, name: i.name_snapshot }))} />}
    </div>
  );
}
