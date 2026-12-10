"use client";

/**
 * The Jarvis sphere: a glass ball that fills with warm light as Jarvis engages.
 *
 *   standby    empty glass + a dotted equator ring, barely moving
 *   connecting the ring unfurls and spirals inward to fill the ball
 *   listening  sparse warm dots that lean in to the owner's voice
 *   thinking   fuller, a slow galaxy turn, the core building up
 *   speaking   full and bright, the core pulses with Jarvis's voice, a few embers
 *   waiting    a saffron ring circles the ball while a Confirm card waits
 *
 * State is shown by fill, light and motion — never by changing hue. Every
 * property is a spring, so state changes always glide.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { buildParticles, buildSparkPool } from "./geometry";
import { glassFragment, glassVertex, glowFragment, glowVertex, particleFragment, particleVertex, sparkFragment, sparkVertex } from "./shaders";
import { LOOKS, modify, STIFFNESS, type OrbLook } from "./states";
import { follow, soft, spring, stepSpring, type Spring } from "./spring";
import type { OrbProps } from "./types";
import { OrbFallback } from "./OrbFallback";

const CAM = 3.6;
/** Camera looks slightly down on the ball, so the equator ring reads as an ellipse. */
const TILT = 0.36;
const EMBERS = 48;
const RING_DOTS = 220;
const RING_RADIUS = 1.24;
const KEYS = Object.keys(LOOKS.idle) as (keyof OrbLook)[];

/** Premultiplied additive: shaders output (rgb × a, a). Keeps the canvas transparent where nothing glows. */
const additive = {
  transparent: true,
  depthWrite: false,
  depthTest: false,
  blending: THREE.CustomBlending,
  blendEquation: THREE.AddEquation,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneFactor,
  blendSrcAlpha: THREE.OneFactor,
  blendDstAlpha: THREE.OneFactor,
} as const;

interface Ember {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  age: number;
  life: number;
  size: number;
  alive: boolean;
}

function Scene({ status, levels, muted = false, waiting = false, error = false, reduced }: OrbProps & { reduced: boolean }) {
  const count = useMemo(() => {
    const small = window.matchMedia?.("(pointer: coarse)").matches || window.innerWidth < 768;
    return small ? 5000 : 9000;
  }, []);
  const particles = useMemo(() => buildParticles(count), [count]);
  const embers = useMemo(() => buildSparkPool(EMBERS), []);
  const ring = useMemo(() => {
    const pool = buildSparkPool(RING_DOTS);
    for (let i = 0; i < RING_DOTS; i++) {
      const a = (i / RING_DOTS) * Math.PI * 2;
      pool.pos.setXYZ(i, Math.cos(a) * RING_RADIUS, 0, Math.sin(a) * RING_RADIUS);
      pool.size.setX(i, 2.5);
    }
    return pool;
  }, []);

  const mats = useMemo(() => {
    const particle = new THREE.ShaderMaterial({
      vertexShader: particleVertex,
      fragmentShader: particleFragment,
      ...additive,
      uniforms: {
        uTime: { value: 0 },
        uDensity: { value: LOOKS.idle.density },
        uRing: { value: 1 },
        uSpin: { value: 0 },
        uCoreAngle: { value: 0 },
        uExpand: { value: 0 },
        uBright: { value: 1 },
        uTwinkle: { value: 0 },
        uCore: { value: 0 },
        uWarmth: { value: LOOKS.idle.warmth },
        uPx: { value: 1 },
        uCamDist: { value: CAM },
      },
    });
    const glass = new THREE.ShaderMaterial({ vertexShader: glassVertex, fragmentShader: glassFragment, ...additive, uniforms: { uRim: { value: LOOKS.idle.rim }, uCore: { value: 0 } } });
    const glow = new THREE.ShaderMaterial({ vertexShader: glowVertex, fragmentShader: glowFragment, ...additive, uniforms: { uCore: { value: 0 }, uHalo: { value: 0 } } });
    const spark = (color: [number, number, number]) =>
      new THREE.ShaderMaterial({
        vertexShader: sparkVertex,
        fragmentShader: sparkFragment,
        ...additive,
        uniforms: { uPx: { value: 1 }, uCamDist: { value: CAM }, uColor: { value: new THREE.Color(...color) } },
      });
    return { particle, glass, glow, ember: spark([1, 0.5, 0.16]), ring: spark([1, 0.58, 0.24]) };
  }, []);

  useEffect(
    () => () => {
      particles.dispose();
      embers.geometry.dispose();
      ring.geometry.dispose();
      Object.values(mats).forEach((m) => m.dispose());
    },
    [particles, embers, ring, mats],
  );

  const springs = useRef(Object.fromEntries(KEYS.map((k) => [k, spring(LOOKS.idle[k])])) as Record<keyof OrbLook, Spring>);
  const wait = useRef(spring(0));
  const env = useRef({ mic: 0, out: 0, low: 0, high: 0 });
  const clock = useRef({ spin: 0, core: 0, ember: 0 });
  const pool = useRef<Ember[]>(Array.from({ length: EMBERS }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, age: 0, life: 1, size: 2, alive: false })));
  const tilted = useRef<THREE.Group>(null);
  const glass = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 20);
    const t = state.clock.elapsedTime;

    // 1. Ease every property toward the current state's look.
    const look = modify(LOOKS[status], { muted, error, reducedMotion: reduced });
    const sp = springs.current;
    for (const k of KEYS) stepSpring(sp[k], look[k], dt, STIFFNESS[k]);
    const w = stepSpring(wait.current, waiting ? 1 : 0, dt, 3);

    // 2. Audio → smooth envelopes (fast attack, slow release: no flicker).
    const lv = levels();
    const e = env.current;
    e.mic = follow(e.mic, soft(lv.mic), dt);
    e.out = follow(e.out, soft(lv.out), dt);
    e.low = follow(e.low, lv.outLow, dt, 0.06, 0.4);
    e.high = follow(e.high, lv.outHigh, dt, 0.03, 0.18);
    const listen = status === "listening" ? e.mic : 0;

    let expand = listen * 0.09 + e.low * 0.05;
    let core = sp.core.x + e.out * 0.55 + e.high * 0.2 + listen * 0.08;
    if (status === "thinking" && !reduced) core += 0.06 * Math.sin(t * 1.7);
    if (reduced) expand = 0;
    const rim = sp.rim.x + listen * 0.3 + e.out * 0.2;
    const bright = sp.bright.x * (1 + listen * 0.2 + e.out * 0.1);

    const c = clock.current;
    c.spin += sp.spin.x * dt;
    c.core += sp.coreSpin.x * dt;

    // 3. Uniforms.
    const px = state.gl.getPixelRatio() * (state.size.height / 340);
    const u = mats.particle.uniforms;
    u.uTime.value = t;
    u.uDensity.value = sp.density.x;
    u.uRing.value = sp.ring.x;
    u.uSpin.value = c.spin;
    u.uCoreAngle.value = c.core;
    u.uExpand.value = expand;
    u.uBright.value = bright;
    u.uTwinkle.value = sp.twinkle.x;
    u.uCore.value = core;
    u.uWarmth.value = sp.warmth.x;
    u.uPx.value = px;
    mats.glass.uniforms.uRim.value = rim;
    mats.glass.uniforms.uCore.value = core;
    mats.glow.uniforms.uCore.value = core * 0.9;
    mats.glow.uniforms.uHalo.value = core * 0.14;
    mats.ember.uniforms.uPx.value = px;
    mats.ring.uniforms.uPx.value = px;

    const breath = status === "idle" && !reduced ? Math.sin((t * Math.PI * 2) / 6) * 0.008 : 0;
    if (tilted.current) {
      tilted.current.scale.setScalar(sp.scale.x + breath);
      tilted.current.rotation.z = reduced ? 0 : Math.sin(t * 0.13) * 0.04;
    }
    glass.current?.scale.setScalar(1 + expand * 0.6);

    // 4. Embers: only while Jarvis speaks, only on stressed syllables, capped.
    const rate = status === "speaking" && !reduced ? Math.max(0, e.high * 1.4 + e.out * 0.6 - 0.35) * 7 : 0;
    c.ember += rate * dt;
    const list = pool.current;
    while (c.ember >= 1) {
      c.ember -= 1;
      const slot = list.find((p) => !p.alive);
      if (!slot) break;
      const uu = Math.random() * 2 - 1;
      const th = Math.random() * Math.PI * 2;
      const s = Math.sqrt(1 - uu * uu);
      const dx = s * Math.cos(th);
      const dy = uu * 0.7;
      const dz = s * Math.sin(th);
      const speed = 0.1 + Math.random() * 0.16;
      Object.assign(slot, { x: dx * 0.98, y: dy * 0.98, z: dz * 0.98, vx: dx * speed, vy: dy * speed + 0.03, vz: dz * speed, age: 0, life: 1.6 + Math.random() * 1.2, size: 2 + Math.random() * 1.6, alive: true });
    }
    const drag = Math.pow(0.4, dt);
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      if (p.alive) {
        p.age += dt;
        if (p.age >= p.life) p.alive = false;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        p.vx *= drag;
        p.vy = p.vy * drag + 0.02 * dt;
        p.vz *= drag;
      }
      embers.pos.setXYZ(i, p.x, p.y, p.z);
      embers.alpha.setX(i, p.alive ? Math.pow(Math.sin((Math.PI * p.age) / p.life), 1.4) * 0.85 : 0);
      embers.size.setX(i, p.size);
    }
    embers.pos.needsUpdate = true;
    embers.alpha.needsUpdate = true;
    embers.size.needsUpdate = true;

    // 5. Waiting ring: a travelling highlight circles the ball.
    if (w > 0.002 || ring.alpha.getX(0) > 0) {
      const turn = reduced ? 0 : t * 0.35;
      const head = reduced ? 0 : t * 1.4;
      for (let i = 0; i < RING_DOTS; i++) {
        const a = (i / RING_DOTS) * Math.PI * 2 + turn;
        ring.pos.setXYZ(i, Math.cos(a) * RING_RADIUS, 0, Math.sin(a) * RING_RADIUS);
        const hl = Math.pow(0.5 + 0.5 * Math.cos(a - head), 6);
        ring.alpha.setX(i, w > 0.002 ? w * (0.26 + 0.9 * hl) : 0);
      }
      ring.pos.needsUpdate = true;
      ring.alpha.needsUpdate = true;
    }
  });

  return (
    <>
      <mesh material={mats.glow} scale={2.9}>
        <planeGeometry args={[1, 1]} />
      </mesh>
      <group ref={tilted} rotation-x={TILT}>
        <points geometry={particles} material={mats.particle} frustumCulled={false} />
        <mesh ref={glass} material={mats.glass}>
          <sphereGeometry args={[1, 64, 48]} />
        </mesh>
        <points geometry={embers.geometry} material={mats.ember} frustumCulled={false} />
        <points geometry={ring.geometry} material={mats.ring} frustumCulled={false} />
      </group>
    </>
  );
}

function useMedia(query: string) {
  const [match, setMatch] = useState(false);
  useEffect(() => {
    const m = window.matchMedia?.(query);
    if (!m) return;
    const on = () => setMatch(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, [query]);
  return match;
}

function usePageVisible() {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const on = () => setVisible(document.visibilityState !== "hidden");
    on();
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);
  return visible;
}

function useWebGL() {
  const [ok, setOk] = useState<boolean | null>(null);
  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      setOk(Boolean(c.getContext("webgl2") || c.getContext("webgl")));
    } catch {
      setOk(false);
    }
  }, []);
  return ok;
}

export default function Orb(props: OrbProps) {
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const visible = usePageVisible();
  const webgl = useWebGL();
  if (webgl === null) return null;
  if (!webgl) return <OrbFallback status={props.status} muted={props.muted} />;
  return (
    <Canvas
      className="pointer-events-none"
      frameloop={visible && !props.paused ? "always" : "never"}
      camera={{ position: [0, 0, CAM], fov: 45 }}
      dpr={[1, 1.75]}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
    >
      <Scene {...props} reduced={reduced} />
    </Canvas>
  );
}
