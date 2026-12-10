import { AlertTriangle, ArrowRight, Send, ShoppingBag, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

/** One bento tile: a small product visual on top, then a title and one line. */
function Tile({ title, body, className, children }: { title: string; body: string; className?: string; children: React.ReactNode }) {
  return (
    <article className={cn("flex flex-col rounded-[24px] border bg-card p-3 sm:p-4", className)}>
      <div className="flex min-h-[220px] flex-1 flex-col justify-center rounded-[18px] bg-muted/60 p-5 sm:p-6">{children}</div>
      <div className="px-2 pb-2 pt-5 sm:px-3">
        <h3 className="text-[17px] font-semibold tracking-[-0.01em]">{title}</h3>
        <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{body}</p>
      </div>
    </article>
  );
}

const Bubble = ({ children }: { children: React.ReactNode }) => (
  <p className="ml-auto w-fit max-w-[85%] rounded-[16px] rounded-br-[4px] bg-foreground px-3.5 py-2.5 text-sm text-background">{children}</p>
);

function GuestOrder() {
  return (
    <div className="mx-auto w-full max-w-md space-y-3">
      <Bubble>Add a masala dosa and a filter coffee</Bubble>
      <p className="agent-trace">→ add_to_cart ×2</p>
      <p className="text-sm">Added both. Anything else?</p>
      <div className="flex items-center gap-2 rounded-xl border bg-card px-3.5 py-2.5 text-[13px]">
        <ShoppingBag className="size-3.5 text-saffron-ink" aria-hidden />
        2 items · <span className="font-semibold tabular-nums">₹170</span>
        <span className="ml-auto inline-flex items-center gap-1 font-medium">
          View cart <ArrowRight className="size-3.5" aria-hidden />
        </span>
      </div>
    </div>
  );
}

function AllergenCheck() {
  return (
    <div className="rounded-[16px] border bg-card p-4">
      <p className="flex items-center gap-2 text-sm font-semibold">
        <AlertTriangle className="size-4 shrink-0 text-warning" aria-hidden /> Lemon Rice contains peanuts
      </p>
      <p className="mt-1 text-[13px] text-muted-foreground">Your profile says you&apos;re allergic to peanuts.</p>
      <div className="mt-3.5 flex flex-wrap gap-2 whitespace-nowrap text-[13px] font-medium">
        <span className="inline-flex h-9 items-center rounded-[10px] bg-primary px-3 text-primary-foreground">Leave it out</span>
        <span className="inline-flex h-9 items-center rounded-[10px] border bg-card px-3">Add anyway</span>
      </div>
    </div>
  );
}

const BOARD = [
  { status: "New", dot: "bg-iris", id: "#0142", item: "2× Masala Dosa", action: "Accept" },
  { status: "Preparing", dot: "bg-saffron", id: "#0141", item: "Chicken Biryani", action: "Ready" },
  { status: "Ready", dot: "bg-success", id: "#0139", item: "3× Idli", action: "Done" },
];

function LiveBoard() {
  return (
    <ul className="space-y-2">
      {BOARD.map((o, i) => (
        <li key={o.id} className={cn("flex items-center gap-3 rounded-[12px] border bg-card px-3 py-2.5", i === 0 && "border-iris-line")}>
          <span className={cn("size-1.5 shrink-0 rounded-full", o.dot)} aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-xs text-muted-foreground">
              <span className="font-mono text-[13px] font-semibold text-foreground">{o.id}</span> · {o.status}
            </span>
            <span className="mt-0.5 block truncate text-[13px]">{o.item}</span>
          </span>
          <span className={cn("inline-flex h-8 shrink-0 items-center rounded-[9px] px-2.5 text-xs font-medium", i === 0 ? "bg-primary text-primary-foreground" : "border")}>{o.action}</span>
        </li>
      ))}
    </ul>
  );
}

const BARS: [string, number][] = [
  ["Masala Dosa", 100],
  ["Chicken Biryani", 72],
  ["Chettinad Chicken", 55],
  ["Filter Coffee", 41],
];

function Answer() {
  return (
    <div className="mx-auto w-full max-w-md space-y-3">
      <Bubble>What sold best this week?</Bubble>
      <p className="agent-trace">→ get_top_items(this_week)</p>
      <ul className="space-y-2.5 pt-1" aria-label="Top dishes this week">
        {BARS.map(([name, w], i) => (
          <li key={name} className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-3 text-[13px]">
            <span className="truncate">{name}</span>
            <span className="h-2 rounded-full bg-background">
              <span className={cn("block h-full rounded-full", i === 2 ? "bg-saffron" : "bg-foreground")} style={{ width: `${w}%` }} />
            </span>
          </li>
        ))}
      </ul>
      <p className="text-sm">Masala Dosa leads. Chettinad Chicken is growing fastest.</p>
    </div>
  );
}

function EmailDraft() {
  return (
    <div className="rounded-[16px] border bg-card p-4">
      <p className="eyebrow">Draft · opted-in guests</p>
      <p className="mt-2.5 text-[15px] font-semibold">A quiet-weekday treat</p>
      <div className="mt-3 space-y-1.5" aria-hidden>
        <span className="block h-2 w-full rounded-full bg-muted" />
        <span className="block h-2 w-11/12 rounded-full bg-muted" />
        <span className="block h-2 w-2/3 rounded-full bg-muted" />
      </div>
      <div className="mt-4 flex items-center gap-2.5 text-[13px]">
        <span className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-primary px-3 font-medium text-primary-foreground">
          <Send className="size-3.5" aria-hidden /> Send
        </span>
        <span className="text-muted-foreground">Sends only when you tap</span>
      </div>
    </div>
  );
}

const BRIEF: [string, string][] = [
  ["Sales", "Up on the same day last week"],
  ["Best seller", "Masala Dosa"],
  ["Reviews", "Two mention slow delivery"],
  ["Stock", "Dosa batter is running low"],
];

function MorningBrief() {
  return (
    <div className="mx-auto w-full max-w-md rounded-[16px] border border-iris-line bg-iris-soft p-4 text-iris-ink sm:p-5">
      <p className="flex items-center gap-2 text-sm font-semibold">
        <span className="flex size-7 items-center justify-center rounded-[9px] bg-iris text-iris-foreground">
          <Sparkles className="size-3.5" aria-hidden />
        </span>
        Good morning. Here&apos;s yesterday.
      </p>
      <dl className="mt-3.5 space-y-2 text-[13px]">
        {BRIEF.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[88px_1fr] gap-2">
            <dt className="font-mono text-[11px] uppercase tracking-[0.1em] opacity-70">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** "Two agents, one kitchen": the bento grid of what the product does. */
export function ProductTiles() {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Tile className="lg:col-span-2" title="Guests order by chatting" body="Typed or spoken, the guest agent fills the cart, applies the best coupon and tracks the order.">
        <GuestOrder />
      </Tile>
      <Tile title="Allergies checked on every add" body="It knows each guest's allergies and stops before adding anything unsafe.">
        <AllergenCheck />
      </Tile>
      <Tile title="A live kitchen board" body="New orders chime in. One tap moves each ticket along.">
        <LiveBoard />
      </Tile>
      <Tile className="lg:col-span-2" title="Answers from your own data" body="Ask about sales, busy hours or reviews and get a chart or table from your database, never a guess.">
        <Answer />
      </Tile>
      <Tile title="Emails only to guests who opted in" body="It drafts the campaign. You read it, then press Send.">
        <EmailDraft />
      </Tile>
      <Tile className="lg:col-span-2" title="A brief before you open" body="Every morning: yesterday's sales, best seller, complaints and anything running low.">
        <MorningBrief />
      </Tile>
    </div>
  );
}
