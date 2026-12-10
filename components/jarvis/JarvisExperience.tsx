"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowLeft, Mic, MicOff, PhoneOff, RotateCcw } from "lucide-react";
import { liveKpisAction } from "@/app/actions/owner";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";
import { JarvisPanels } from "./JarvisPanels";
import { useJarvis, type Caption, type JarvisStatus } from "./useJarvis";
import { OrbDebugPanel, SAMPLE_CAPTIONS, SAMPLE_PANEL, useOrbDebug } from "./orb/OrbDebug";

const Orb = dynamic(() => import("./orb/Orb"), { ssr: false });

const EASE = [0.2, 0.7, 0.2, 1] as const;

/** Warm ambient light behind the sphere: brightness follows the state, the hue never changes. */
const AMBIENT: Record<JarvisStatus, number> = { idle: 0.35, connecting: 0.55, listening: 0.65, thinking: 0.8, speaking: 1 };

type Kpis = { revenue_today_paise: number; active_orders: number };

const mmss = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

function stateLabel(status: JarvisStatus, o: { muted: boolean; waiting: boolean; error: boolean }) {
  if (o.error) return "Disconnected";
  if (status === "idle") return "Tap the sphere to talk";
  if (o.waiting && status !== "speaking") return "Waiting for your OK";
  if (status === "connecting") return "Waking up";
  if (status === "listening") return o.muted ? "Muted" : "Listening";
  return status === "thinking" ? "Thinking" : "Speaking";
}

/** Jarvis's line, revealed word by word as it arrives. */
function Reveal({ text }: { text: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <>
      {words.map((w, i) => (
        <motion.span
          key={`${i}-${w}`}
          className="mr-[0.26em] inline-block"
          initial={{ opacity: 0, y: 6, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ delay: Math.min(i, 40) * 0.035, duration: 0.5, ease: EASE }}
        >
          {w}
        </motion.span>
      ))}
    </>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <span className="flex items-baseline gap-1.5 whitespace-nowrap">
      <span className="text-white/35">{label}</span>
      <span className="tabular-nums text-white/80">{value}</span>
    </span>
  );
}

export function JarvisExperience() {
  const j = useJarvis();
  const dbg = useOrbDebug();
  const [kpis, setKpis] = useState<Kpis | null>(null);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const r = await liveKpisAction();
      if (alive && r.ok) setKpis(r.data as Kpis);
    };
    void load();
    const t = setInterval(load, 30_000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [j.dataTick]);

  // Esc ends the session.
  const { active, end } = j;
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && end();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, end]);

  // What the sphere and labels show (the dev debugger can override it).
  const d = dbg?.state;
  const status = d?.status ?? j.status;
  const muted = d ? d.muted : j.muted && j.active;
  const waiting = d ? d.waiting : j.panels.some((p) => (p.type === "confirm" && (p.state === "pending" || p.state === "running")) || (p.type === "email" && !p.done));
  const error = d ? d.error : !!j.error;
  const panels = d?.panel ? [SAMPLE_PANEL, ...j.panels] : j.panels;
  const captions: Caption[] = d?.captions ? SAMPLE_CAPTIONS : j.captions;
  const levels = dbg?.levels ?? j.levels;
  const hasPanels = panels.length > 0;

  const toggle = () => (j.active ? j.end() : void j.start());
  const lastUser = [...captions].reverse().find((c) => c.role === "user");
  const lastJarvis = [...captions].reverse().find((c) => c.role === "assistant");
  const label = stateLabel(status, { muted, waiting, error });
  const placeholder = status === "connecting" ? "Waking up Jarvis…" : j.active ? "Try “How are we doing today?”" : (j.notice ?? "Your voice for the restaurant — orders, sales and the menu.");

  return (
    <MotionConfig reducedMotion="user">
      <div className="fixed inset-0 z-[60] flex h-[100dvh] max-h-[100dvh] flex-col overflow-hidden bg-[#0b0a09] text-[#f4efe6]" style={{ colorScheme: "dark" }}>
        {/* Soft vignette so the edges fall away into black */}
        <div aria-hidden className="pointer-events-none fixed inset-0 bg-[radial-gradient(120%_90%_at_50%_45%,transparent_55%,rgba(0,0,0,0.55)_100%)]" />

        {/* Top bar */}
        <header className="relative z-10 shrink-0 pt-[env(safe-area-inset-top)]">
          <div className="mx-auto flex max-w-[1500px] items-center gap-3 px-3 py-3 sm:px-6 sm:py-4">
            <Link
              href="/owner"
              aria-label="Back to dashboard"
              className="flex size-10 items-center justify-center rounded-full text-white/45 transition hover:bg-white/[0.06] hover:text-white active:scale-95 focus-visible:ring-2 focus-visible:ring-white/30"
            >
              <ArrowLeft className="size-4" />
            </Link>
            <span className="font-display text-lg leading-none tracking-[-0.02em]">Jarvis</span>
            <div className="ml-auto flex items-center gap-4 font-mono text-[11px] sm:gap-6 sm:text-xs">
              <Stat label="Today" value={kpis ? formatINR(kpis.revenue_today_paise) : "—"} />
              <Stat label="Active" value={kpis?.active_orders ?? "—"} />
              <span className="hidden sm:flex" title={j.latencyMs != null ? `Last reply in ${j.latencyMs} ms` : undefined}>
                <Stat label={j.active ? "Live" : "Time"} value={j.startedAt && now ? mmss(now - j.startedAt) : now ? new Date(now).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" }) : "—"} />
              </span>
            </div>
          </div>
        </header>

        <main className={cn("relative mx-auto flex min-h-0 w-full max-w-[1500px] flex-1 flex-col lg:flex-row", hasPanels ? "overflow-y-auto overscroll-contain lg:overflow-hidden" : "overflow-hidden")}>
          {/* Sphere + captions */}
          <motion.section
            layout
            transition={{ duration: 0.7, ease: EASE }}
            // With results open on a phone the page scrolls, so the sphere column keeps its natural height.
            className={cn("flex w-full flex-col items-center px-5 pb-4 [justify-content:safe_center]", hasPanels ? "flex-none pt-2 lg:min-h-0 lg:flex-1 lg:pt-0" : "min-h-0 flex-1")}
          >
            <motion.div
              layout
              transition={{ duration: 0.7, ease: EASE }}
              role="button"
              tabIndex={0}
              aria-label={j.active ? "End Jarvis session" : "Start Jarvis"}
              onClick={toggle}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), toggle())}
              className={cn(
                "relative aspect-square shrink-0 cursor-pointer touch-manipulation rounded-full outline-none focus-visible:ring-1 focus-visible:ring-white/25",
                hasPanels ? "w-[clamp(11rem,min(62vw,34dvh),20rem)] lg:w-[min(54dvh,34rem)]" : "w-[clamp(15rem,min(88vw,54dvh),38rem)]",
              )}
            >
              <div
                aria-hidden
                className="pointer-events-none absolute -inset-[45%] transition-opacity duration-[1200ms]"
                style={{ opacity: error ? 0.15 : AMBIENT[status] * (muted ? 0.5 : 1), background: "radial-gradient(closest-side, rgba(255,164,88,0.13), rgba(255,140,60,0.04) 55%, transparent)" }}
              />
              <Orb status={status} levels={levels} muted={muted} waiting={waiting} error={error} />
            </motion.div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={label}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.35, ease: EASE }}
                role="status"
                aria-live="polite"
                className={cn("mt-1 font-mono text-[11px] uppercase tracking-[0.28em]", waiting && status !== "speaking" && !error ? "text-[#ffb889]" : "text-white/40")}
              >
                {label}
              </motion.p>
            </AnimatePresence>

            {/* Captions */}
            <div className="mt-5 flex min-h-[5.5rem] w-full max-w-2xl flex-col items-center gap-2 px-1 text-center" aria-live="polite">
              <AnimatePresence mode="popLayout" initial={false}>
                {lastUser && (
                  <motion.p key={lastUser.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: EASE }} className="line-clamp-2 text-[15px] leading-snug text-white/40">
                    {lastUser.text}
                  </motion.p>
                )}
                {lastJarvis && (
                  <motion.p key={lastJarvis.id} exit={{ opacity: 0 }} className="text-balance font-display text-[1.35rem] leading-[1.2] tracking-[-0.02em] text-[#f6efe4] sm:text-[1.75rem]">
                    <Reveal text={lastJarvis.text} />
                  </motion.p>
                )}
              </AnimatePresence>
              {!captions.length && !error && <p className="max-w-md text-[15px] leading-snug text-white/35">{placeholder}</p>}
            </div>

            {j.error && !d && (
              <div role="alert" className="mt-3 w-full max-w-md rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-center backdrop-blur-xl">
                <p className="text-sm text-[#ffb4a6] [overflow-wrap:anywhere] sm:text-[15px]">{j.error.message}</p>
                {j.error.kind !== "auth" && j.error.kind !== "config" && (
                  <button onClick={() => void j.start()} className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#f6efe4] px-5 py-2 text-sm font-semibold text-[#0b0a09] transition hover:bg-white active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-white/40">
                    <RotateCcw className="size-4" aria-hidden /> Reconnect
                  </button>
                )}
              </div>
            )}
            {j.notice && captions.length > 0 && !j.error && <p className="mt-2 w-full max-w-md px-1 text-center text-sm text-white/40 [overflow-wrap:anywhere]">{j.notice}</p>}
          </motion.section>

          {/* Results: slide in beside the sphere on desktop, below it on mobile */}
          <AnimatePresence>
            {hasPanels && (
              <motion.aside
                key="panels"
                initial={{ opacity: 0, x: 32 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 32 }}
                transition={{ duration: 0.6, ease: EASE }}
                className="w-full shrink-0 px-4 pb-4 lg:w-[420px] lg:min-h-0 lg:overflow-y-auto lg:px-0 lg:py-6 lg:pr-6 [scrollbar-width:thin]"
                aria-label="Jarvis results"
              >
                <JarvisPanels panels={panels} onConfirm={j.confirm} onCancel={j.cancel} onDismiss={j.dismiss} onEmailOutcome={j.emailOutcome} />
              </motion.aside>
            )}
          </AnimatePresence>
        </main>

        {/* Controls — within thumb reach, safe-area aware */}
        <div className="relative z-10 shrink-0 px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-3">
          <div className="mx-auto flex max-w-[1500px] items-center justify-center gap-3">
            <button
              onClick={j.toggleMute}
              disabled={!j.active}
              aria-pressed={j.muted}
              aria-label={j.muted ? "Unmute microphone" : "Mute microphone"}
              className={cn(
                "flex size-12 items-center justify-center rounded-full border transition active:scale-95 focus-visible:ring-2 focus-visible:ring-white/30 disabled:opacity-25",
                j.muted ? "border-[#ff9a5c]/40 bg-[#ff7a2e]/10 text-[#ffb889]" : "border-white/10 bg-white/[0.04] text-white/75 hover:bg-white/[0.08]",
              )}
            >
              {j.muted ? <MicOff className="size-5" /> : <Mic className="size-5" />}
            </button>
            <button
              onClick={toggle}
              aria-label={j.active ? "End session" : "Start session"}
              className={cn(
                "flex h-12 min-w-[9rem] items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-white/30",
                j.active ? "border border-white/10 bg-white/[0.06] text-white hover:bg-white/[0.1]" : "bg-[#f6efe4] text-[#0b0a09] hover:bg-white",
              )}
            >
              {j.active ? <PhoneOff className="size-4 text-[#ff8f7a]" /> : <Mic className="size-4" />}
              {j.active ? "End" : "Start talking"}
            </button>
          </div>
        </div>

        {dbg && <OrbDebugPanel state={dbg.state} setState={dbg.setState} />}
      </div>
    </MotionConfig>
  );
}
