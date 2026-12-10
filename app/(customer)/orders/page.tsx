import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ReceiptText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";
import { DishImage } from "@/components/site/DishImage";
import { Accent, PageIntro } from "@/components/site/PageIntro";
import { ReorderButton } from "@/components/site/ReorderButton";
import { requireUser } from "@/lib/auth";
import { getMenu } from "@/lib/services/menu";
import { listMyOrders } from "@/lib/services/orders";
import { formatINR, STATUS_LABEL } from "@/lib/format";
import { formatDateTime } from "@/lib/time";

export const metadata: Metadata = { title: "My orders" };
export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const user = await requireUser();
  const [orders, menu] = await Promise.all([listMyOrders(user.userId, 30), getMenu()]);
  return (
    <div className="pb-10 pt-10 sm:pt-14">
      <PageIntro eyebrow={`${orders.length} ${orders.length === 1 ? "order" : "orders"}`} title={<>My <Accent>orders.</Accent></>} />
      {orders.length === 0 ? (
        <EmptyState icon={ReceiptText} title="No orders yet" description="Your orders show up here, with live tracking while they cook." className="py-16">
          <Link href="/menu" className={buttonVariants()}>
            Browse the menu
          </Link>
        </EmptyState>
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {orders.map((o) => {
            const photos = o.order_items.map((i) => (i.menu_item_id ? menu.byId.get(i.menu_item_id)?.image_url : null) ?? null).slice(0, 3);
            return (
              <li key={o.id} className="flex gap-4 rounded-[24px] border bg-card p-4 sm:p-5">
                <div className="flex shrink-0 -space-x-6">
                  {photos.map((src, i) => (
                    <DishImage key={i} src={src} fallbackHint={o.order_items[i]?.name_snapshot} alt="" className="size-16 rounded-[16px] border-2 border-card sm:size-20" />
                  ))}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link href={`/orders/${o.id}`} className="font-mono text-sm font-semibold hover:underline">
                      {o.order_number}
                    </Link>
                    <Badge variant={o.status === "completed" ? "success" : ["cancelled", "refunded", "payment_failed"].includes(o.status) ? "muted" : "default"}>{STATUS_LABEL[o.status]}</Badge>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-[15px]">{o.order_items.map((i) => `${i.qty}× ${i.name_snapshot}`).join(", ")}</p>
                  <p className="mt-1 text-[13px] text-muted-foreground">
                    {formatDateTime(o.created_at)} · <span className="capitalize">{o.order_type.replace("_", "-")}</span>
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-display text-2xl tabular-nums">{formatINR(o.total_paise)}</span>
                    <span className="flex gap-2">
                      <ReorderButton orderId={o.id} />
                      <Link href={`/orders/${o.id}`} className={buttonVariants({ size: "sm", variant: "outline" })}>
                        Details <ArrowRight aria-hidden />
                      </Link>
                    </span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
