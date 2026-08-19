import React from "react";
import { AbsoluteFill } from "remotion";
import { ShapeElement } from "../../../engine/types/project";

export const ShapeRenderer: React.FC<{
  element: ShapeElement;
  compositionWidth: number;
  compositionHeight: number;
}> = ({ element, compositionWidth, compositionHeight }) => {
  const baseStyle: React.CSSProperties = {
    position: "absolute",
    left: element.x - element.width / 2,
    top: element.y - element.height / 2,
    width: element.width,
    height: element.height,
    transform: `scale(${element.scaleX}, ${element.scaleY}) rotate(${element.rotation}deg)`,
    opacity: element.opacity,
  };

  switch (element.shapeType) {
    case "rectangle":
      return (
        <div
          style={{
            ...baseStyle,
            backgroundColor: element.fillColor,
            border: element.strokeWidth > 0 ? `${element.strokeWidth}px solid ${element.strokeColor}` : undefined,
          }}
        />
      );
    case "roundedRectangle":
      return (
        <div
          style={{
            ...baseStyle,
            backgroundColor: element.fillColor,
            borderRadius: Math.min(element.width, element.height) * 0.15,
            border: element.strokeWidth > 0 ? `${element.strokeWidth}px solid ${element.strokeColor}` : undefined,
          }}
        />
      );
    case "circle":
      return (
        <div
          style={{
            ...baseStyle,
            backgroundColor: element.fillColor,
            borderRadius: "50%",
            border: element.strokeWidth > 0 ? `${element.strokeWidth}px solid ${element.strokeColor}` : undefined,
          }}
        />
      );
    case "line":
      return (
        <div
          style={{
            ...baseStyle,
            height: element.strokeWidth || 2,
            backgroundColor: element.strokeColor || element.fillColor,
            borderRadius: 1,
          }}
        />
      );
    case "divider":
      return (
        <div
          style={{
            ...baseStyle,
            height: 2,
            backgroundColor: element.fillColor,
            opacity: 0.5,
          }}
        />
      );
    case "arrow": {
      const arrowWidth = element.width;
      const arrowHeight = element.height;
      return (
        <svg
          style={{
            ...baseStyle,
            width: arrowWidth,
            height: arrowHeight,
            overflow: "visible",
          }}
          viewBox={`0 0 ${arrowWidth} ${arrowHeight}`}
        >
          <defs>
            <marker
              id={`arrowhead-${element.id}`}
              markerWidth="10"
              markerHeight="7"
              refX="10"
              refY="3.5"
              orient="auto"
            >
              <polygon points="0 0, 10 3.5, 0 7" fill={element.fillColor} />
            </marker>
          </defs>
          <line
            x1="0"
            y1={arrowHeight / 2}
            x2={arrowWidth - 10}
            y2={arrowHeight / 2}
            stroke={element.fillColor}
            strokeWidth={element.strokeWidth || 3}
            markerEnd={`url(#arrowhead-${element.id})`}
          />
        </svg>
      );
    }
    default:
      return null;
  }
};
