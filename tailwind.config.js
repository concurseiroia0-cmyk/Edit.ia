/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        editor: {
          bg: "#0f0f0f",
          surface: "#1a1a1a",
          border: "#2a2a2a",
          hover: "#333333",
          accent: "#3b82f6",
          "accent-hover": "#2563eb",
          text: "#e5e5e5",
          "text-muted": "#888888",
          "text-dim": "#555555",
          timeline: {
            bg: "#111111",
            track: "#1e1e1e",
            "track-hover": "#252525",
            element: "#3b82f6",
            "element-selected": "#60a5fa",
            playhead: "#ef4444",
            ruler: "#222222",
          },
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [],
};
