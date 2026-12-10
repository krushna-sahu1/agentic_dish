import type { JarvisStatus } from "../useJarvis";
import type { OrbLevels } from "./types";

/** Synthetic speech envelope: syllables at ~4.5 Hz, phrase-level swells and short pauses. */
export function fakeVoice(t: number) {
  const syl = Math.max(0, Math.sin(t * 9)) ** 1.5;
  const phrase = 0.55 + 0.45 * Math.sin(t * 1.3);
  const gap = Math.sin(t * 0.37) > -0.55 ? 1 : 0;
  return syl * phrase * gap;
}

/** Orb levels for a demo (no microphone): voice appears only while listening or speaking. */
export function demoLevels(status: JarvisStatus, muted = false): OrbLevels {
  const v = fakeVoice(performance.now() / 1000);
  return {
    mic: status === "listening" && !muted ? v * 0.55 : 0,
    out: status === "speaking" ? v : 0,
    outLow: status === "speaking" ? v * 0.7 : 0,
    outHigh: status === "speaking" ? v ** 2 * 0.9 : 0,
  };
}
