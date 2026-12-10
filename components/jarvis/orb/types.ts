import type { JarvisStatus } from "../useJarvis";

/** Raw per-frame audio readings (0..1). The orb smooths them itself. */
export interface OrbLevels {
  mic: number;
  out: number;
  outLow: number;
  outHigh: number;
}

export interface OrbProps {
  status: JarvisStatus;
  /** Read every frame; must not trigger React renders. */
  levels: () => OrbLevels;
  muted?: boolean;
  /** A Confirm card (or an email draft) is waiting for the owner's OK. */
  waiting?: boolean;
  error?: boolean;
  /** Stop rendering (e.g. while scrolled out of view). */
  paused?: boolean;
}
