"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Check } from "lucide-react";
import type { JarvisStatus } from "@/components/jarvis/useJarvis";
import { demoLevels } from "@/components/jarvis/orb/demo";
import { cn } from "@/lib/utils";

const Orb = dynamic(() => import("@/components/jarvis/orb/Orb"), { ssr: false });

const EASE = [0.2, 0.7, 0.2, 1] as const;

type Scene = { q: string; a: string; change?: { title: string; before: string; after: string } };

/** A sample conversation with the owner's voice assistant (dishes from the demo menu). */
const SCENES: Scene[] = [
  { q: "How many orders are waiting?", a: "Two. The oldest came in six minutes ago — shall I accept it?", change: { title: "Order #0142", before: "New", after: "Accepted · ready in 20 min" } },
  { q: "What sold best this week?", a: "Masala Dosa, by a distance. Chettinad Chicken is climbing fastest." },
  { q: "Mark Idli sold out for today.", a: "Here's the change. Tap Confirm and it's done.", change: { title: "Idli", before: "Available", after: "Sold out today" } },
];

type Phase = "idle" | "listening" | "thinking" | "speaking" | "waiting";
const DURATION: Record<Phase, number> = { idle: 1600, listening: 2300, thinking: 1300, speaking: 3400, waiting: 2800 };
const LABEL: Record<Phase, string> = { idle: "Standby", listening: "Listening", thinking: "Thinking", speaking: "Speaking", waiting: "Waiting for your OK" };

/** Hero visual: the real Jarvis sphere running through a short scripted conversation. */
export function HeroJarvis() {
  const [scene, setScene] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [inView, setInView] = useState(true);
  const box = useRef<HTMLDivElement>(null);
  const s = SCENES[scene];
  const status: JarvisStatus = phase === "waiting" ? "speaking" : phase;
  const statusRef = useRef(status);
  statusRef.current = status;
  // While waiting for the OK the sphere settles: no voice, just the ring.
  const levels = useCallback(() => demoLevels(phase === "waiting" ? "thinking" : statusRef.current), [phase]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    const t = window.setTimeout(() => {
      const order: Phase[] = ["idle", "listening", "thinking", "speaking", ...(s.change ? (["waiting"] as Phase[]) : [])];
      const next = order[order.indexOf(phase) + 1];
      if (next) setPhase(next);
      else {
        setScene((i) => (i + 1) % SCENES.length);
        setPhase("idle");
      }
    }, DURATION[phase]);
    return () => window.clearTimeout(t);
  }, [phase, inView, s.change]);

  const showQ = phase !== "idle";
  const showA = phase === "speaking" || phase === "waiting";

  return (
    <MotionConfig reducedMotion="user">
      <div ref={box} className="relative overflow-hidden rounded-[28px] border border-sidebar-border bg-sidebar text-sidebar-foreground shadow-[0_60px_120px_-48px_rgb(20_19_15/0.55)]">
        <div className="flex items-center justify-between px-5 pt-5 sm:px-6">
          <span className="font-display text-lg leading-none">Jarvis</span>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={phase}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.3, ease: EASE }}
              className={cn("font-mono text-[11px] uppercase tracking-[0.2em]", phase === "waiting" ? "text-saffron" : "text-sidebar-muted")}
            >
              {LABEL[phase]}
            </motion.span>
          </AnimatePresence>
        </div>

        <div className="relative mx-auto aspect-square w-[82%] max-w-[420px]">
          <div aria-hidden className="pointer-events-none absolute -inset-[30%] bg-[radial-gradient(closest-side,rgb(255_164_88/0.12),transparent)]" />
          <Orb status={status} levels={levels} waiting={phase === "waiting"} paused={!inView} />
        </div>

        <div className="flex min-h-[10.5rem] flex-col items-center gap-2 px-6 pb-7 text-center" aria-hidden>
          <AnimatePresence mode="popLayout" initial={false}>
            {showQ && (
              <motion.p key={`q${scene}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: EASE }} className="text-[15px] text-sidebar-muted">
                “{s.q}”
              </motion.p>
            )}
            {showA && (
              <motion.p key={`a${scene}`} exit={{ opacity: 0 }} className="max-w-sm text-balance font-display text-xl leading-snug tracking-[-0.02em]">
                {s.a.split(" ").map((w, i) => (
                  <motion.span key={i} className="mr-[0.25em] inline-block" initial={{ opacity: 0, filter: "blur(6px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} transition={{ delay: i * 0.05, duration: 0.45, ease: EASE }}>
                    {w}
                  </motion.span>
                ))}
              </motion.p>
            )}
            {phase === "waiting" && s.change && (
              <motion.div
                key={`c${scene}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: EASE }}
                className="mt-2 flex w-full max-w-sm items-center gap-3 rounded-2xl border border-sidebar-border bg-sidebar-accent px-4 py-3 text-left text-sm"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{s.change.title}</span>
                  <span className="block truncate text-sidebar-muted">
                    {s.change.before} → <span className="text-saffron">{s.change.after}</span>
                  </span>
                </span>
                <span className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-sidebar-foreground px-3.5 text-[13px] font-medium text-sidebar">
                  <Check className="size-3.5" /> Confirm
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
