import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { MotionConfig } from "../../../engine/types/animations";

export const MotionAnimation: React.FC<{
  config: MotionConfig;
  totalDuration: number;
  children: React.ReactNode;
}> = ({ config, totalDuration, children }) => {
  if (config.preset === "none") return <>{children}</>;

  const frame = useCurrentFrame();
  const intensity = config.intensity;
  const amp = config.amplitude;
  const freq = config.frequency;

  let tx = 0;
  let ty = 0;
  let scale = 1;
  let rotation = 0;

  switch (config.preset) {
    case "floating":
      ty = Math.sin(frame * freq) * amp * intensity;
      tx = Math.cos(frame * freq * 0.7) * amp * 0.3 * intensity;
      break;
    case "breathing":
      scale = 1 + Math.sin(frame * freq) * 0.05 * intensity;
      break;
    case "slowZoom":
      scale = 1 + (frame / totalDuration) * 0.15 * intensity;
      break;
    case "slowPan":
      tx = Math.sin(frame * freq * 0.5) * amp * 0.5 * intensity;
      ty = Math.cos(frame * freq * 0.3) * amp * 0.2 * intensity;
      break;
    case "horizontalDrift":
      tx = Math.sin(frame * freq) * amp * intensity;
      break;
    case "verticalDrift":
      ty = Math.sin(frame * freq) * amp * intensity;
      break;
    case "subtleRotation":
      rotation = Math.sin(frame * freq * 0.5) * 3 * intensity;
      break;
    case "shake": {
      const shakeX = Math.sin(frame * freq * 8) * amp * 0.5 * intensity;
      const shakeY = Math.cos(frame * freq * 11) * amp * 0.3 * intensity;
      tx = shakeX;
      ty = shakeY;
      break;
    }
    case "pulse":
      scale = 1 + Math.abs(Math.sin(frame * freq)) * 0.1 * intensity;
      break;
  }

  const transform = `translate(${tx}px, ${ty}px) scale(${scale}) rotate(${rotation}deg)`;

  return (
    <AbsoluteFill style={{ transform }}>
      {children}
    </AbsoluteFill>
  );
};
