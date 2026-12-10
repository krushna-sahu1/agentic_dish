"use client";

/**
 * Development-only orb tuner: add ?orbDebug=1 to /owner/jarvis to force any
 * state, fake speech levels, and drop in sample captions and a result panel.
 * Never active in production builds.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import type { JarvisStatus, Panel } from "../useJarvis";
import type { OrbLevels } from "./types";

const STATUSES: JarvisStatus[] = ["idle", "connecting", "listening", "thinking", "speaking"];

export interface OrbDebugState {
  status: JarvisStatus;
  muted: boolean;
  waiting: boolean;
  error: boolean;
  voice: boolean;
  captions: boolean;
  panel: boolean;
}

/** Fake speech: syllables at ~4.5 Hz with phrase-level swells and pauses. */
function fakeVoice(t: number) {
  const syl = Math.max(0, Math.sin(t * 9)) ** 1.5;
  const phrase = 0.55 + 0.45 * Math.sin(t * 1.3);
  const gap = Math.sin(t * 0.37) > -0.55 ? 1 : 0;
  return syl * phrase * gap;
}

export const SAMPLE_PANEL: Panel = {
  id: "debug-kpis",
  type: "data",
  tool: "get_live_kpis",
  spec: { kind: "kpis", title: "Today so far", period: "Thu 10 Dec", revenue_paise: 1843000, orders: 42, active_orders: 7, waiting: 2, avg_rating: 4.6 },
};

export const SAMPLE_CAPTIONS = [
  { id: "debug-u", role: "user" as const, text: "How are we doing today?" },
  { id: "debug-a", role: "assistant" as const, text: "Strong day so far — forty-two orders and eighteen thousand in revenue. Two orders are waiting to be accepted." },
];

export function useOrbDebug() {
  const [state, setState] = useState<OrbDebugState | null>(null);
  const ref = useRef(state);
  ref.current = state;

  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if (new URLSearchParams(window.location.search).get("orbDebug") !== "1") return;
    setState({ status: "idle", muted: false, waiting: false, error: false, voice: true, captions: false, panel: false });
  }, []);

  const levels = useCallback((): OrbLevels => {
    const s = ref.current;
    if (!s?.voice) return { mic: 0, out: 0, outLow: 0, outHigh: 0 };
    const v = fakeVoice(performance.now() / 1000);
    return {
      mic: s.status === "listening" && !s.muted ? v * 0.55 : 0,
      out: s.status === "speaking" ? v : 0,
      outLow: s.status === "speaking" ? v * 0.7 : 0,
      outHigh: s.status === "speaking" ? v ** 2 * 0.9 : 0,
    };
  }, []);

  return state ? { state, setState, levels } : null;
}

export function OrbDebugPanel({ state, setState }: { state: OrbDebugState; setState: (s: OrbDebugState) => void }) {
  const toggle = (k: keyof Omit<OrbDebugState, "status">) => setState({ ...state, [k]: !state[k] });
  const chip = (on: boolean) => `rounded-md px-2 py-1 ${on ? "bg-white text-black" : "bg-white/10 text-white/70 hover:bg-white/20"}`;
  return (
    <div className="fixed left-3 top-20 z-[70] w-56 space-y-2 rounded-xl border border-white/10 bg-black/80 p-3 font-mono text-[11px] text-white backdrop-blur" data-testid="orb-debug">
      <p className="text-white/50">orb debug</p>
      <div className="flex flex-wrap gap-1">
        {STATUSES.map((s) => (
          <button key={s} className={chip(state.status === s)} onClick={() => setState({ ...state, status: s })} data-orb-status={s}>
            {s}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-1">
        {(["muted", "waiting", "error", "voice", "captions", "panel"] as const).map((k) => (
          <button key={k} className={chip(state[k])} onClick={() => toggle(k)} data-orb-flag={k}>
            {k}
          </button>
        ))}
      </div>
    </div>
  );
}
