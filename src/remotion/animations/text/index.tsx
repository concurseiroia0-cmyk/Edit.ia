import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { TextAnimConfig } from "../../../engine/types/animations";
import { TextHighlight } from "../../../engine/types/project";

// ─── Typewriter ──────────────────────────────────────────────────────
const Typewriter: React.FC<{
  text: string;
  config: TextAnimConfig;
  style: React.CSSProperties;
}> = ({ text, config, style }) => {
  const frame = useCurrentFrame();
  const totalFrames = config.durationFrames;
  const charsToShow = Math.floor(
    interpolate(frame, [0, totalFrames], [0, text.length], {
      extrapolateRight: "clamp",
      extrapolateLeft: "clamp",
    })
  );
  return <span style={style}>{text.slice(0, charsToShow)}</span>;
};

// ─── Word by Word ────────────────────────────────────────────────────
const WordByWord: React.FC<{
  text: string;
  config: TextAnimConfig;
  style: React.CSSProperties;
  highlights?: TextHighlight[];
}> = ({ text, config, style, highlights }) => {
  const frame = useCurrentFrame();
  const words = text.split(" ");
  const stagger = config.staggerFrames;

  return (
    <span style={{ ...style, display: "inline" }}>
      {words.map((word, i) => {
        const wordStart = i * stagger;
        const opacity = interpolate(frame, [wordStart, wordStart + 8], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const translateY = interpolate(frame, [wordStart, wordStart + 8], [10, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const highlight = highlights?.find((h) => word.includes(h.word));
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity,
              transform: `translateY(${translateY}px)`,
              marginRight: 6,
              color: highlight?.color || style.color,
              backgroundColor: highlight?.backgroundColor || "transparent",
              fontWeight: highlight?.fontWeight || style.fontWeight,
              fontSize: highlight?.fontSize || style.fontSize,
              textDecoration: highlight?.underline ? "underline" : undefined,
            }}
          >
            {word}
          </span>
        );
      })}
    </span>
  );
};

// ─── Character by Character ──────────────────────────────────────────
const CharByChar: React.FC<{
  text: string;
  config: TextAnimConfig;
  style: React.CSSProperties;
}> = ({ text, config, style }) => {
  const frame = useCurrentFrame();
  const stagger = config.staggerFrames;

  return (
    <span style={{ ...style, display: "inline" }}>
      {Array.from(text).map((char, i) => {
        const charStart = i * stagger;
        const opacity = interpolate(frame, [charStart, charStart + 5], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <span key={i} style={{ display: "inline-block", opacity }}>
            {char === " " ? "\u00A0" : char}
          </span>
        );
      })}
    </span>
  );
};

// ─── Line by Line ────────────────────────────────────────────────────
const LineByLine: React.FC<{
  text: string;
  config: TextAnimConfig;
  style: React.CSSProperties;
}> = ({ text, config, style }) => {
  const frame = useCurrentFrame();
  const lines = text.split("\n");
  const stagger = config.staggerFrames || 10;

  return (
    <span style={{ ...style, display: "inline" }}>
      {lines.map((line, i) => {
        const lineStart = i * stagger;
        const opacity = interpolate(frame, [lineStart, lineStart + 10], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const translateY = interpolate(frame, [lineStart, lineStart + 10], [15, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <span key={i} style={{ display: "block", opacity, transform: `translateY(${translateY}px)` }}>
            {line}
          </span>
        );
      })}
    </span>
  );
};

// ─── Highlight ───────────────────────────────────────────────────────
const HighlightText: React.FC<{
  text: string;
  config: TextAnimConfig;
  style: React.CSSProperties;
  highlights?: TextHighlight[];
}> = ({ text, config, style, highlights }) => {
  const frame = useCurrentFrame();

  if (!highlights || highlights.length === 0) {
    return <span style={style}>{text}</span>;
  }

  const words = text.split(" ");
  return (
    <span style={{ ...style, display: "inline" }}>
      {words.map((word, i) => {
        const highlight = highlights.find((h) => h.word.toUpperCase() === word.toUpperCase());
        if (highlight) {
          const highlightStart = i * (config.staggerFrames || 3);
          const scale = interpolate(frame, [highlightStart, highlightStart + 8], [1, 1.15], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                transform: `scale(${scale})`,
                color: highlight.color || "#fbbf24",
                backgroundColor: highlight.backgroundColor || "rgba(251,191,36,0.15)",
                padding: "0 4px",
                borderRadius: 4,
                fontWeight: highlight.fontWeight || 800,
                marginRight: 6,
              }}
            >
              {word}
            </span>
          );
        }
        return (
          <span key={i} style={{ display: "inline-block", marginRight: 6 }}>
            {word}
          </span>
        );
      })}
    </span>
  );
};

// ─── Reveal (mask clip) ──────────────────────────────────────────────
const RevealText: React.FC<{
  text: string;
  config: TextAnimConfig;
  style: React.CSSProperties;
}> = ({ text, config, style }) => {
  const frame = useCurrentFrame();
  const clipX = interpolate(frame, [0, config.durationFrames], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <span style={{ ...style, clipPath: `inset(0 ${100 - clipX}% 0 0)` }}>
      {text}
    </span>
  );
};

// ─── Main Text Animation Component ───────────────────────────────────
export const TextAnimation: React.FC<{
  config: TextAnimConfig;
  text: string;
  highlights?: TextHighlight[];
  style?: React.CSSProperties;
  children: (renderedText: React.ReactNode) => React.ReactNode;
}> = ({ config, text, highlights, style = {}, children }) => {
  if (config.preset === "none") return <>{children(text)}</>;

  const baseStyle: React.CSSProperties = {
    display: "inline-block",
    whiteSpace: "pre-wrap",
    ...style,
  };

  let rendered: React.ReactNode;

  switch (config.preset) {
    case "fade": {
      const frame = useCurrentFrame();
      const opacity = interpolate(frame, [0, config.durationFrames], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      rendered = <span style={{ ...baseStyle, opacity }}>{text}</span>;
      break;
    }
    case "slide": {
      const frame = useCurrentFrame();
      const tx = interpolate(frame, [0, config.durationFrames], [-30, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const opacity = interpolate(frame, [0, config.durationFrames * 0.5], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      rendered = <span style={{ ...baseStyle, transform: `translateX(${tx}px)`, opacity, display: "inline-block" }}>{text}</span>;
      break;
    }
    case "scale": {
      const frame = useCurrentFrame();
      const s = interpolate(frame, [0, config.durationFrames], [0.5, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const opacity = interpolate(frame, [0, config.durationFrames * 0.3], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      rendered = <span style={{ ...baseStyle, transform: `scale(${s})`, opacity, display: "inline-block" }}>{text}</span>;
      break;
    }
    case "pop": {
      const frame = useCurrentFrame();
      const t = Math.min(1, frame / Math.max(1, config.durationFrames));
      const s = t < 0.6 ? interpolate(t, [0, 0.6], [0, 1.15]) : interpolate(t, [0.6, 1], [1.15, 1]);
      const opacity = interpolate(t, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });
      rendered = <span style={{ ...baseStyle, transform: `scale(${s})`, opacity, display: "inline-block" }}>{text}</span>;
      break;
    }
    case "typewriter":
      rendered = <Typewriter text={text} config={config} style={baseStyle} />;
      break;
    case "wordByWord":
      rendered = <WordByWord text={text} config={config} style={baseStyle} highlights={highlights} />;
      break;
    case "charByChar":
      rendered = <CharByChar text={text} config={config} style={baseStyle} />;
      break;
    case "lineByLine":
      rendered = <LineByLine text={text} config={config} style={baseStyle} />;
      break;
    case "highlight":
      rendered = <HighlightText text={text} config={config} style={baseStyle} highlights={highlights} />;
      break;
    case "reveal":
      rendered = <RevealText text={text} config={config} style={baseStyle} />;
      break;
    case "maskReveal": {
      const frame = useCurrentFrame();
      const clipY = interpolate(frame, [0, config.durationFrames], [100, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      rendered = <span style={{ ...baseStyle, clipPath: `inset(${clipY}% 0 0 0)` }}>{text}</span>;
      break;
    }
    default:
      rendered = <span style={baseStyle}>{text}</span>;
  }

  return <>{children(rendered)}</>;
};
