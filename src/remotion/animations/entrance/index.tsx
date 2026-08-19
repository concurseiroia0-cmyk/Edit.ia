import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { EntranceConfig } from "../../../engine/types/animations";
import { getEasingFn } from "../../../engine/utils/keyframes";

// ─── Generic Entrance Wrapper ────────────────────────────────────────
export const EntranceAnimation: React.FC<{
  config: EntranceConfig;
  totalDuration: number;
  children: React.ReactNode;
}> = ({ config, totalDuration, children }) => {
  if (config.preset === "none") return <>{children}</>;

  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = config.delayFrames;
  const end = start + config.durationFrames;
  const t = Math.max(0, Math.min(1, (frame - start) / Math.max(1, end - start)));

  // Always render; clamp progress outside range
  const progress = frame < start ? 0 : frame > end ? 1 : t;
  const easingFn = getEasingFn(config.easing);
  const easedProgress = easingFn(progress);

  let style: React.CSSProperties = {};

  switch (config.preset) {
    case "fadeIn": {
      const opacity = interpolate(progress, [0, 1], [config.startOpacity ?? 0, 1]);
      style = { opacity };
      break;
    }
    case "slideInLeft": {
      const tx = interpolate(progress, [0, 1], [config.startX ?? -100, 0]);
      const opacity = interpolate(progress, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
      style = { transform: `translateX(${tx}%)`, opacity };
      break;
    }
    case "slideInRight": {
      const tx = interpolate(progress, [0, 1], [config.startX ?? 100, 0]);
      const opacity = interpolate(progress, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
      style = { transform: `translateX(${tx}%)`, opacity };
      break;
    }
    case "slideInTop": {
      const ty = interpolate(progress, [0, 1], [config.startY ?? -100, 0]);
      const opacity = interpolate(progress, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
      style = { transform: `translateY(${ty}%)`, opacity };
      break;
    }
    case "slideInBottom": {
      const ty = interpolate(progress, [0, 1], [config.startY ?? 100, 0]);
      const opacity = interpolate(progress, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
      style = { transform: `translateY(${ty}%)`, opacity };
      break;
    }
    case "scaleIn": {
      const scale = spring({ frame: Math.max(0, frame - start), fps, config: { damping: 12, stiffness: 100 }, durationInFrames: config.durationFrames });
      const opacity = interpolate(progress, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
      style = { transform: `scale(${scale})`, opacity };
      break;
    }
    case "popIn": {
      const scale = spring({ frame: Math.max(0, frame - start), fps, config: { damping: 8, stiffness: 200 }, durationInFrames: config.durationFrames });
      const opacity = interpolate(progress, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
      style = { transform: `scale(${scale})`, opacity };
      break;
    }
    case "bounceIn": {
      const bounceProgress = interpolate(progress, [0, 1], [0, 1]);
      const bounce = bounceProgress < 0.6
        ? interpolate(bounceProgress, [0, 0.36, 0.6], [0, 1.2, 0.9])
        : interpolate(bounceProgress, [0.6, 0.78, 0.9, 1], [0.9, 1.05, 0.97, 1]);
      const opacity = interpolate(progress, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
      style = { transform: `scale(${bounce})`, opacity };
      break;
    }
    case "blurIn": {
      const blur = interpolate(progress, [0, 1], [config.startBlur ?? 20, 0]);
      const opacity = interpolate(progress, [0, 0.5], [0, 1], { extrapolateRight: "clamp" });
      style = { filter: `blur(${blur}px)`, opacity };
      break;
    }
    case "rotateIn": {
      const rotation = interpolate(progress, [0, 1], [config.startRotation ?? -180, 0]);
      const scale = interpolate(progress, [0, 1], [config.startScale ?? 0.5, 1]);
      const opacity = interpolate(progress, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
      style = { transform: `rotate(${rotation}deg) scale(${scale})`, opacity };
      break;
    }
    case "zoomIn": {
      const scale = interpolate(progress, [0, 1], [0.3, 1]);
      const opacity = interpolate(progress, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
      style = { transform: `scale(${scale})`, opacity };
      break;
    }
    case "zoomOut": {
      const scale = interpolate(progress, [0, 1], [2, 1]);
      const opacity = interpolate(progress, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
      style = { transform: `scale(${scale})`, opacity };
      break;
    }
    case "elasticIn": {
      const p = Math.max(0, frame - start) / Math.max(1, config.durationFrames);
      const c4 = (2 * Math.PI) / 3;
      const elastic = p === 0 ? 0 : p === 1 ? 1 : Math.pow(2, -10 * p) * Math.sin((p * 10 - 0.75) * c4) + 1;
      const opacity = interpolate(progress, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
      style = { transform: `scale(${elastic})`, opacity };
      break;
    }
  }

  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
};
