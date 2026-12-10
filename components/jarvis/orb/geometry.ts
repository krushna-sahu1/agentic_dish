import * as THREE from "three";

/** Mulberry32: deterministic so the sphere looks the same on every visit. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const RING_SLOTS = 180;

/**
 * Every particle has two homes: a spot inside the ball (aVol) and a spot on the
 * dotted equator ring (aRing). The shader blends between them. aTier decides
 * the order in which particles appear as the sphere fills.
 */
export function buildParticles(count: number) {
  const rand = rng(20261210);
  const vol = new Float32Array(count * 3);
  const ring = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  const tier = new Float32Array(count);
  const size = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    // Direction uniform on the sphere; radius slightly biased outward so the
    // projected ball reads evenly instead of piling up in the middle.
    const u = rand() * 2 - 1;
    const th = rand() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const r = Math.pow(rand(), 0.3) * 0.95;
    vol.set([s * Math.cos(th) * r, u * r, s * Math.sin(th) * r], i * 3);

    // Ring: particles share a fixed number of slots, so it reads as dotted.
    const slot = Math.floor(rand() * RING_SLOTS);
    const a = (slot / RING_SLOTS) * Math.PI * 2;
    const rr = 1 + (rand() - 0.5) * 0.014;
    ring.set([Math.cos(a) * rr, (rand() - 0.5) * 0.01, Math.sin(a) * rr], i * 3);

    seed[i] = rand();
    tier[i] = rand();
    // Mostly fine dust, a few brighter stars.
    size[i] = 1.25 + Math.pow(rand(), 3) * 3;
  }

  const g = new THREE.BufferGeometry();
  // `position` is required by three for bounds; the shader uses aVol/aRing.
  g.setAttribute("position", new THREE.BufferAttribute(vol, 3));
  g.setAttribute("aVol", new THREE.BufferAttribute(vol, 3));
  g.setAttribute("aRing", new THREE.BufferAttribute(ring, 3));
  g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
  g.setAttribute("aTier", new THREE.BufferAttribute(tier, 1));
  g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1.6);
  return g;
}

/** A pool of points whose position/alpha/size are written from the CPU each frame. */
export function buildSparkPool(count: number) {
  const g = new THREE.BufferGeometry();
  const pos = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
  const alpha = new THREE.BufferAttribute(new Float32Array(count), 1);
  const size = new THREE.BufferAttribute(new Float32Array(count), 1);
  pos.setUsage(THREE.DynamicDrawUsage);
  alpha.setUsage(THREE.DynamicDrawUsage);
  size.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute("position", pos);
  g.setAttribute("aAlpha", alpha);
  g.setAttribute("aSize", size);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 2);
  return { geometry: g, pos, alpha, size };
}
