import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { CameraConfig } from "../../../engine/types/animations";
import { getEasingFn } from "../../../engine/utils/keyframes";

export const CameraEffect: React.FC<{
  config: CameraConfig;
  totalDuration: number;
  children: React.ReactNode;
}> = ({ config, totalDuration, children }) => {
  if (config.preset === "none") return <>{children}</>;

  const frame = useCurrentFrame();
  const start = config.delayFrames;
  const end = start + config.durationFrames;
  const progress = Math.max(0, Math.min(1, (frame - start) / Math.max(1, end - start)));

  let tx = 0;
  let ty = 0;
  let scale = 1;
  let rotation = 0;

  switch (config.preset) {
    case "kenBurnsIn":
      scale = interpolate(progress, [0, 1], [config.startScale || 1.2, config.endScale || 1]);
      tx = interpolate(progress, [0, 1], [-20, 0]);
      break;
    case "kenBurnsOut":
      scale = interpolate(progress, [0, 1], [config.startScale || 1, config.endScale || 1.2]);
      tx = interpolate(progress, [0, 1], [0, 20]);
      break;
    case "slowZoomIn":
      scale = interpolate(progress, [0, 1], [1, config.endScale || 1.15]);
      break;
    case "slowZoomOut":
      scale = interpolate(progress, [0, 1], [1.15, 1]);
      break;
    case "panLeft":
      tx = interpolate(progress, [0, 1], [0, -(config.intensity || 50)]);
      break;
    case "panRight":
      tx = interpolate(progress, [0, 1], [0, config.intensity || 50]);
      break;
    case "panUp":
      ty = interpolate(progress, [0, 1], [0, -(config.intensity || 50)]);
      break;
    case "panDown":
      ty = interpolate(progress, [0, 1], [0, config.intensity || 50]);
      break;
    case "zoomPan":
      scale = interpolate(progress, [0, 1], [1, config.endScale || 1.2]);
      tx = interpolate(progress, [0, 1], [config.startX || 0, config.endX || 30]);
      ty = interpolate(progress, [0, 1], [config.startY || 0, config.endY || 10]);
      break;
    case "zoomIn":
      scale = interpolate(progress, [0, 1], [1, config.endScale || 1.3]);
      break;
    case "zoomOut":
      scale = interpolate(progress, [0, 1], [1.3, 1]);
      break;
    case "pan":
      tx = interpolate(progress, [0, 1], [config.startX || -30, config.endX || 30]);
      ty = interpolate(progress, [0, 1], [config.startY || -10, config.endY || 10]);
      break;
    case "shake": {
      const shakeAmp = (config.intensity || 5) * interpolate(progress, [0, 1], [1, 0]);
      tx = Math.sin(frame * 0.8) * shakeAmp;
      ty = Math.cos(frame * 1.1) * shakeAmp * 0.6;
      rotation = Math.sin(frame * 0.6) * 0.5 * shakeAmp;
      break;
    }
    case "push": {
      const pushScale = interpolate(progress, [0, 0.5, 1], [1, 1.1, 1]);
      tx = interpolate(progress, [0, 1], [config.startX || 0, config.endX || 0]);
      scale = pushScale;
      break;
    }
  }

  const transform = `translate(${tx}px, ${ty}px) scale(${scale}) rotate(${rotation}deg)`;

  return (
    <AbsoluteFill style={{ transform, transformOrigin: "center center" }}>
      {children}
    </AbsoluteFill>
  );
};
