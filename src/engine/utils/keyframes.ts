import { EasingName, Keyframe, KeyframeTrack } from "../types/animations";

// ─── Easing Functions ────────────────────────────────────────────────
function linear(t: number): number {
  return t;
}

function easeInQuad(t: number): number {
  return t * t;
}

function easeOutQuad(t: number): number {
  return t * (2 - t);
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
}

function easeInCubic(t: number): number {
  return t * t * t;
}

function easeOutCubic(t: number): number {
  return --t * t * t + 1;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1;
}

function spring(t: number): number {
  const c4 = (2 * Math.PI) / 3;
  return t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
}

function bounceOut(t: number): number {
  const n1 = 7.5625;
  const d1 = 2.75;
  if (t < 1 / d1) return n1 * t * t;
  if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
  if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
  return n1 * (t -= 2.625 / d1) * t + 0.984375;
}

function bounceIn(t: number): number {
  return 1 - bounceOut(1 - t);
}

function elasticOut(t: number): number {
  if (t === 0 || t === 1) return t;
  return Math.pow(2, -10 * t) * Math.sin((t - 0.075) * (2 * Math.PI) / 0.3) + 1;
}

// ─── Get easing function ─────────────────────────────────────────────
export function getEasingFn(name: EasingName): (t: number) => number {
  switch (name) {
    case "linear": return linear;
    case "easeIn": return easeInCubic;
    case "easeOut": return easeOutCubic;
    case "easeInOut": return easeInOutCubic;
    case "spring": return spring;
    case "bounceIn": return bounceIn;
    case "bounceOut": return bounceOut;
    case "elastic": return elasticOut;
    default: return easeOutCubic;
  }
}

// ─── Interpolate between keyframes ───────────────────────────────────
export function interpolateKeyframes(
  track: KeyframeTrack,
  currentFrame: number
): number {
  const { keyframes } = track;
  if (keyframes.length === 0) return 0;
  if (keyframes.length === 1) return keyframes[0].value;

  // Sort by frame
  const sorted = [...keyframes].sort((a, b) => a.frame - b.frame);

  // Before first keyframe
  if (currentFrame <= sorted[0].frame) return sorted[0].value;

  // After last keyframe
  if (currentFrame >= sorted[sorted.length - 1].frame)
    return sorted[sorted.length - 1].value;

  // Find surrounding keyframes
  for (let i = 0; i < sorted.length - 1; i++) {
    const k0 = sorted[i];
    const k1 = sorted[i + 1];
    if (currentFrame >= k0.frame && currentFrame <= k1.frame) {
      const range = k1.frame - k0.frame;
      if (range === 0) return k0.value;
      const t = (currentFrame - k0.frame) / range;
      const easingFn = getEasingFn(k1.easing || "linear");
      const easedT = easingFn(t);
      return k0.value + (k1.value - k0.value) * easedT;
    }
  }

  return sorted[sorted.length - 1].value;
}

// ─── Interpolate a simple pair of values with easing ─────────────────
export function interpolateWithEasing(
  frame: number,
  fromFrame: number,
  toFrame: number,
  fromValue: number,
  toValue: number,
  easing: EasingName
): number {
  if (toFrame === fromFrame) return fromValue;
  const t = Math.max(0, Math.min(1, (frame - fromFrame) / (toFrame - fromFrame)));
  const easingFn = getEasingFn(easing);
  const easedT = easingFn(t);
  return fromValue + (toValue - fromValue) * easedT;
}

// ─── Clamp ───────────────────────────────────────────────────────────
export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}
