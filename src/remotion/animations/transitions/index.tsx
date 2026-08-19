import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { TransitionPreset } from "../../../engine/types/animations";

export const Transition: React.FC<{
  preset: TransitionPreset;
  durationFrames: number;
  children: React.ReactNode;
}> = ({ preset, durationFrames, children }) => {
  if (preset === "none" || !children) return <>{children}</>;

  const frame = useCurrentFrame();
  const progress = Math.max(0, Math.min(1, frame / Math.max(1, durationFrames)));

  let style: React.CSSProperties = {};

  switch (preset) {
    case "fade": {
      const opacity = interpolate(progress, [0, 1], [0, 1]);
      style = { opacity };
      break;
    }
    case "crossfade": {
      const opacity = interpolate(progress, [0, 1], [0, 1]);
      style = { opacity };
      break;
    }
    case "slide": {
      const tx = interpolate(progress, [0, 1], [100, 0]);
      style = { transform: `translateX(${tx}%)` };
      break;
    }
    case "push": {
      const tx = interpolate(progress, [0, 1], [100, 0]);
      style = { transform: `translateX(${tx}%)` };
      break;
    }
    case "zoom": {
      const scale = interpolate(progress, [0, 1], [0.3, 1]);
      const opacity = interpolate(progress, [0, 0.5], [0, 1], { extrapolateRight: "clamp" });
      style = { transform: `scale(${scale})`, opacity };
      break;
    }
    case "blur": {
      const blur = interpolate(progress, [0, 1], [20, 0]);
      const opacity = interpolate(progress, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
      style = { filter: `blur(${blur}px)`, opacity };
      break;
    }
    case "wipe": {
      const clipX = interpolate(progress, [0, 1], [100, 0]);
      style = { clipPath: `inset(0 ${clipX}% 0 0)` };
      break;
    }
    case "circleReveal": {
      const radius = interpolate(progress, [0, 1], [0, 150]);
      style = { clipPath: `circle(${radius}% at 50% 50%)` };
      break;
    }
    case "lightFlash": {
      const flash = progress < 0.5
        ? interpolate(progress, [0, 0.3], [0, 1], { extrapolateRight: "clamp" })
        : interpolate(progress, [0.5, 1], [1, 0], { extrapolateLeft: "clamp" });
      style = {
        filter: `brightness(${1 + flash * 3})`,
      };
      break;
    }
    case "cameraZoom": {
      const s = interpolate(progress, [0, 1], [3, 1]);
      const o = interpolate(progress, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
      style = { transform: `scale(${s})`, opacity: o };
      break;
    }
  }

  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
};
