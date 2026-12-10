/**
 * How the sphere looks in each Jarvis state. State is shown by how full and how
 * lit the sphere is, never by changing hue: one warm white-gold palette, with
 * saffron reserved for the embers and the "waiting for your OK" ring.
 *
 * Every number here is a spring target; the orb eases toward it each frame.
 */
import type { JarvisStatus } from "../useJarvis";

export interface OrbLook {
  /** Share of the particle pool that is visible (0..1). */
  density: number;
  /** 1 = particles sit on the equator ring, 0 = they fill the ball. */
  ring: number;
  /** Rotation speed of the whole field (rad/s). */
  spin: number;
  /** Extra rotation speed at the core, so the inside turns faster than the shell (rad/s). */
  coreSpin: number;
  /** Core glow, before audio. */
  core: number;
  /** Glass rim brightness. */
  rim: number;
  /** Overall particle brightness. */
  bright: number;
  /** 0 = amber, 0.5 = gold, 1 = warm white. */
  warmth: number;
  /** Star-like shimmer amount (kept slow and low). */
  twinkle: number;
  /** Overall scale. */
  scale: number;
}

export const LOOKS: Record<JarvisStatus, OrbLook> = {
  // The empty glass ball with a dotted equator ring — calm, almost still.
  idle: { density: 0.075, ring: 1, spin: 0.09, coreSpin: 0, core: 0, rim: 0.7, bright: 1.15, warmth: 0.15, twinkle: 0.15, scale: 1 },
  // The ring opens up and spirals inward to fill the ball.
  connecting: { density: 0.2, ring: 0, spin: 0.5, coreSpin: 0.9, core: 0.12, rim: 0.6, bright: 1.2, warmth: 0.3, twinkle: 0.2, scale: 1 },
  // Sparse warm dots that lean in to your voice.
  listening: { density: 0.2, ring: 0, spin: 0.12, coreSpin: 0.15, core: 0.06, rim: 0.62, bright: 1.35, warmth: 0.35, twinkle: 0.3, scale: 1 },
  // Fuller, a slow galaxy turn and a building core.
  thinking: { density: 0.6, ring: 0, spin: 0.22, coreSpin: 1.05, core: 0.32, rim: 0.7, bright: 1.3, warmth: 0.65, twinkle: 0.45, scale: 1 },
  // Full and bright; the core pulses with the voice.
  speaking: { density: 0.92, ring: 0, spin: 0.14, coreSpin: 0.35, core: 0.42, rim: 0.82, bright: 1.5, warmth: 0.85, twinkle: 0.4, scale: 1.02 },
};

/** Applied on top of the state's look. */
export function modify(look: OrbLook, opts: { muted: boolean; error: boolean; reducedMotion: boolean }): OrbLook {
  let l = { ...look };
  if (opts.muted && l.ring < 1) l = { ...l, density: l.density * 0.55, bright: l.bright * 0.55, core: l.core * 0.3, rim: l.rim * 0.7, warmth: l.warmth * 0.6 };
  if (opts.error) l = { ...l, bright: l.bright * 0.45, core: 0, rim: l.rim * 0.6, scale: 0.94, spin: l.spin * 0.4, coreSpin: 0 };
  if (opts.reducedMotion) l = { ...l, spin: 0, coreSpin: 0, twinkle: 0 };
  return l;
}

/** Spring stiffness per property (rad/s). Density and ring move slower so morphs read as deliberate. */
export const STIFFNESS: Record<keyof OrbLook, number> = {
  density: 2.2,
  ring: 1.8,
  spin: 3,
  coreSpin: 2.2,
  core: 5,
  rim: 4,
  bright: 4,
  warmth: 2,
  twinkle: 3,
  scale: 5,
};
