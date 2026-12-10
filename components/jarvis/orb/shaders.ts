/**
 * GLSL for the Jarvis sphere. Everything renders with premultiplied additive
 * blending (One, One) on a transparent canvas: each shader outputs
 * (colour × coverage, coverage), so black adds nothing and the canvas stays
 * see-through where there is no light.
 */

/** Shared warm palette: amber → gold → warm white by `w` (0..1). */
const PALETTE = /* glsl */ `
  vec3 warmTone(float w) {
    vec3 amber = vec3(1.0, 0.52, 0.18);
    vec3 gold = vec3(1.0, 0.8, 0.52);
    vec3 white = vec3(1.0, 0.95, 0.88);
    return mix(mix(amber, gold, smoothstep(0.0, 0.5, w)), white, smoothstep(0.5, 1.0, w));
  }
`;

// ---------------------------------------------------------------- particle field
export const particleVertex = /* glsl */ `
  uniform float uTime;
  uniform float uDensity;
  uniform float uRing;
  uniform float uSpin;
  uniform float uCoreAngle;
  uniform float uExpand;
  uniform float uBright;
  uniform float uTwinkle;
  uniform float uCore;
  uniform float uPx;
  uniform float uCamDist;
  attribute vec3 aVol;
  attribute vec3 aRing;
  attribute float aSeed;
  attribute float aTier;
  attribute float aSize;
  varying float vAlpha;
  varying float vTone;
  varying float vHot;

  mat2 rot(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat2(c, -s, s, c);
  }

  void main() {
    // Visible share of the pool: particles fade in by rank as density rises.
    float vis = clamp((uDensity - aTier) / 0.035, 0.0, 1.0);

    // Ring -> volume, staggered per particle so the ring unfurls instead of snapping.
    float m = clamp((1.0 - uRing) * 1.8 - aSeed * 0.8, 0.0, 1.0);
    m = m * m * (3.0 - 2.0 * m);

    // Volume position: whole-field spin plus extra spin toward the core (a slow galaxy).
    vec3 v = aVol;
    float r = length(v);
    float inner = (1.0 - r) * (1.0 - r);
    v.xz = rot(uSpin + uCoreAngle * inner) * v.xz;
    v *= 1.0 + uExpand * (0.35 + 0.65 * r) * (0.7 + 0.6 * aSeed);

    vec3 ring = aRing;
    ring.xz = rot(uSpin * 0.6) * ring.xz;

    vec3 p = mix(ring, v, m);
    // Spiral while travelling between the ring and the volume.
    float transit = m * (1.0 - m) * 4.0;
    p.xz = rot(transit * (1.4 + aSeed)) * p.xz;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    // Depth cue: the back of the ball is smaller and dimmer.
    float front = 1.0 - clamp((-mv.z - uCamDist + 1.1) / 2.2, 0.0, 1.0);
    float twinkle = 0.7 + 0.3 * sin(uTime * (0.45 + aSeed * 1.1) + aSeed * 61.0);
    float hot = uCore * (1.0 - smoothstep(0.0, 0.75, r)) * m;
    // Limb brightening: dots near the silhouette catch more light, which
    // gives the ball its glowing edge.
    vec4 centre = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    float limb = smoothstep(0.62, 0.97, length(mv.xy - centre.xy)) * m;

    gl_PointSize = aSize * uPx * (0.55 + 0.6 * front) * (uCamDist / -mv.z) * (1.0 + hot * 0.4);
    vAlpha = vis * uBright * (0.1 + 0.9 * front * front) * mix(1.0, twinkle, uTwinkle) * (1.0 + hot * 1.2 + limb * 0.9) * (1.0 + (1.0 - m) * 0.5);
    vTone = aSeed;
    vHot = hot;
  }
`;

export const particleFragment = /* glsl */ `
  uniform float uWarmth;
  varying float vAlpha;
  varying float vTone;
  varying float vHot;
  ${PALETTE}

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    // A crisp point of light with only a whisper of halo, so thousands of
    // them stay separate stars instead of adding up to fog.
    float core = exp(-d * d * 30.0);
    float halo = smoothstep(0.5, 0.15, d) * 0.06;
    float w = clamp(uWarmth + (vTone - 0.5) * 0.55 + vHot * 0.5, 0.0, 1.0);
    float a = (core + halo) * vAlpha;
    gl_FragColor = vec4(warmTone(w) * a, a);
  }
`;

// ---------------------------------------------------------------- glass shell
export const glassVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

export const glassFragment = /* glsl */ `
  uniform float uRim;
  uniform float uCore;
  varying vec3 vNormal;
  varying vec3 vView;

  void main() {
    vec3 n = normalize(vNormal);
    float f = 1.0 - max(dot(n, normalize(vView)), 0.0);
    float rim = pow(f, 4.5);
    float edge = pow(f, 16.0);
    float spec = pow(max(dot(n, normalize(vec3(-0.45, 0.62, 0.65))), 0.0), 48.0);
    float body = 0.006 * (0.3 + 0.7 * n.y);
    vec3 warm = vec3(1.0, 0.86, 0.68);
    vec3 col = warm * (rim * 0.26 + edge * 0.55) * uRim
      + vec3(1.0, 0.97, 0.92) * spec * 0.1 * uRim
      + warm * body * uRim
      + vec3(1.0, 0.66, 0.36) * rim * uCore * 0.22;
    gl_FragColor = vec4(col, max(col.r, max(col.g, col.b)));
  }
`;

// ---------------------------------------------------------------- core glow (camera-facing quad)
export const glowVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const glowFragment = /* glsl */ `
  uniform float uCore;
  uniform float uHalo;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float core = exp(-d * d * 48.0) * uCore;
    float halo = exp(-d * d * 7.0) * uHalo;
    vec3 col = vec3(1.0, 0.9, 0.74) * core + vec3(1.0, 0.62, 0.3) * halo;
    gl_FragColor = vec4(col, max(col.r, max(col.g, col.b)));
  }
`;

// ---------------------------------------------------------------- embers + waiting ring
export const sparkVertex = /* glsl */ `
  uniform float uPx;
  uniform float uCamDist;
  attribute float aAlpha;
  attribute float aSize;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float front = 1.0 - clamp((-mv.z - uCamDist + 1.3) / 2.6, 0.0, 1.0);
    gl_PointSize = aSize * uPx * (uCamDist / -mv.z);
    vAlpha = aAlpha * (0.3 + 0.7 * front);
  }
`;

export const sparkFragment = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = (smoothstep(0.5, 0.0, d) * 0.6 + exp(-d * d * 50.0) * 0.8) * vAlpha;
    gl_FragColor = vec4(uColor * a, a);
  }
`;
