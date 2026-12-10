import type { JarvisStatus } from "../useJarvis";
import { cn } from "@/lib/utils";

const FILL: Record<JarvisStatus, number> = { idle: 0.25, connecting: 0.45, listening: 0.55, thinking: 0.75, speaking: 1 };

/** No WebGL: a still glass sphere whose inner light follows the state. */
export function OrbFallback({ status, muted }: { status: JarvisStatus; muted?: boolean }) {
  const fill = FILL[status] * (muted ? 0.5 : 1);
  return (
    <div className="pointer-events-none relative size-full" aria-hidden>
      <div
        className="absolute inset-[17%] rounded-full shadow-[inset_0_0_0_1px_rgba(255,224,190,0.16),inset_0_-30px_60px_rgba(0,0,0,0.35)]"
        style={{ background: "radial-gradient(circle at 34% 26%, rgba(255,246,232,0.12), transparent 30%)" }}
      />
      <div
        className={cn("absolute inset-[17%] rounded-full transition-opacity duration-700", status === "speaking" && "animate-pulse")}
        style={{
          opacity: fill,
          background: "radial-gradient(circle, rgba(255,232,196,0.75) 0%, rgba(255,176,98,0.28) 38%, rgba(255,140,60,0.06) 68%, transparent 71%)",
        }}
      />
    </div>
  );
}
