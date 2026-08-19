import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { AnimationConfig } from "../../engine/types/animations";
import { EntranceAnimation } from "./entrance";
import { ExitAnimation } from "./exit";
import { MotionAnimation } from "./motion";
import { CameraEffect } from "./camera";
import { VisualEffects } from "./effects";

/**
 * V2AnimationLayer wraps any element with the full animation pipeline:
 * 1. Camera effect (applied to inner content)
 * 2. Visual effects (blur, brightness, etc.)
 * 3. Entrance animation (on element appearance)
 * 4. Motion/loop animation (continuous movement)
 * 5. Exit animation (on element disappearance)
 *
 * This is the main compositing layer used by all V2 element renderers.
 */
export const V2AnimationLayer: React.FC<{
  animation: AnimationConfig;
  totalDuration: number;
  children: React.ReactNode;
}> = ({ animation, totalDuration, children }) => {
  // Build the layer from inside out:
  // Camera → Effects → Entrance → Motion → Exit

  let content = children;

  // 1. Camera effect (innermost)
  if (animation.camera.preset !== "none") {
    content = (
      <CameraEffect config={animation.camera} totalDuration={totalDuration}>
        {content}
      </CameraEffect>
    );
  }

  // 2. Visual effects
  const hasEffects =
    animation.effects.blur > 0 ||
    animation.effects.brightness !== 1 ||
    animation.effects.contrast !== 1 ||
    animation.effects.saturation !== 1 ||
    animation.effects.grayscale > 0 ||
    animation.effects.dropShadow.blur > 0 ||
    animation.effects.glow.spread > 0 ||
    animation.effects.vignette.intensity > 0 ||
    animation.effects.filmGrain.intensity > 0;

  if (hasEffects) {
    content = (
      <VisualEffects config={animation.effects}>
        {content}
      </VisualEffects>
    );
  }

  // 3. Entrance
  if (animation.entrance.preset !== "none") {
    content = (
      <EntranceAnimation config={animation.entrance} totalDuration={totalDuration}>
        {content}
      </EntranceAnimation>
    );
  }

  // 4. Motion/loop
  if (animation.motion.preset !== "none") {
    content = (
      <MotionAnimation config={animation.motion} totalDuration={totalDuration}>
        {content}
      </MotionAnimation>
    );
  }

  // 5. Exit (outermost)
  if (animation.exit.preset !== "none") {
    content = (
      <ExitAnimation config={animation.exit} totalDuration={totalDuration}>
        {content}
      </ExitAnimation>
    );
  }

  return <>{content}</>;
};
