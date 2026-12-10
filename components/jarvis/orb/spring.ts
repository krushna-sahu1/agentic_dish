/**
 * Critically damped spring, integrated implicitly so it stays stable at any
 * frame rate. `omega` is the stiffness in rad/s (higher = snappier).
 */
export interface Spring {
  x: number;
  v: number;
}

export const spring = (x = 0): Spring => ({ x, v: 0 });

export function stepSpring(s: Spring, target: number, dt: number, omega: number) {
  const f = 1 + 2 * dt * omega;
  const oo = omega * omega;
  const hoo = dt * oo;
  const hhoo = dt * hoo;
  const detInv = 1 / (f + hhoo);
  const x = (f * s.x + dt * s.v + hhoo * target) * detInv;
  const v = (s.v + hoo * (target - s.x)) * detInv;
  s.x = x;
  s.v = v;
  return x;
}

/**
 * Audio envelope follower: rises fast (attack) and falls slowly (release), so
 * the orb follows the shape of speech instead of flickering with every sample.
 */
export function follow(current: number, input: number, dt: number, attack = 0.045, release = 0.32) {
  const tau = input > current ? attack : release;
  return current + (input - current) * (1 - Math.exp(-dt / tau));
}

/** Soft knee: quiet input still registers, loud input never slams to 1. */
export const soft = (x: number, k = 2.4) => 1 - Math.exp(-Math.max(0, x) * k);
