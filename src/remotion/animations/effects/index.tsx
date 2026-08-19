import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, random } from "remotion";
import { VisualEffectsConfig } from "../../../engine/types/animations";

export const VisualEffects: React.FC<{
  config: VisualEffectsConfig;
  children: React.ReactNode;
}> = ({ config, children }) => {
  const frame = useCurrentFrame();

  const filters: string[] = [];
  if (config.blur > 0) filters.push(`blur(${config.blur}px)`);
  if (config.brightness !== 1) filters.push(`brightness(${config.brightness})`);
  if (config.contrast !== 1) filters.push(`contrast(${config.contrast})`);
  if (config.saturation !== 1) filters.push(`saturate(${config.saturation})`);
  if (config.grayscale > 0) filters.push(`grayscale(${config.grayscale})`);

  const style: React.CSSProperties = {};
  if (filters.length > 0) style.filter = filters.join(" ");

  // Drop shadow
  const ds = config.dropShadow;
  if (ds.blur > 0) {
    style.filter = (style.filter || "") + ` drop-shadow(${ds.x}px ${ds.y}px ${ds.blur}px ${ds.color})`;
  }

  return (
    <AbsoluteFill style={style}>
      {children}
      {/* Glow overlay */}
      {config.glow.spread > 0 && (
        <AbsoluteFill
          style={{
            boxShadow: `inset 0 0 ${config.glow.spread}px ${config.glow.color}`,
            opacity: config.glow.opacity,
            pointerEvents: "none",
          }}
        />
      )}
      {/* Vignette */}
      {config.vignette.intensity > 0 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse at center, transparent 40%, ${config.vignette.color} 100%)`,
            opacity: config.vignette.intensity,
            pointerEvents: "none",
          }}
        />
      )}
      {/* Film grain - simple noise overlay */}
      {config.filmGrain.intensity > 0 && (
        <AbsoluteFill
          style={{
            opacity: config.filmGrain.intensity * 0.15,
            mixBlendMode: "overlay",
            pointerEvents: "none",
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
            backgroundSize: "256px 256px",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
