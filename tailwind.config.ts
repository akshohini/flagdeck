import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        base: {
          950: "#08090B",
          900: "#0D0E11",
          850: "#111318",
          800: "#16181D",
          700: "#1D2027",
          600: "#282B33",
          500: "#3A3E48",
        },
        ink: {
          100: "#F5F6F8",
          300: "#C7C9D1",
          500: "#8B8D98",
          700: "#5C5F6A",
        },
        accent: {
          DEFAULT: "#6E56CF",
          bright: "#8A70F0",
          dim: "#4A3B8C",
          soft: "rgba(110,86,207,0.14)",
        },
        ok: {
          DEFAULT: "#3FB556",
          soft: "rgba(63,181,86,0.14)",
        },
        warn: {
          DEFAULT: "#D9A441",
          soft: "rgba(217,164,65,0.14)",
        },
        danger: {
          DEFAULT: "#E5484D",
          soft: "rgba(229,72,77,0.14)",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      borderRadius: {
        xl: "10px",
        "2xl": "14px",
      },
      boxShadow: {
        panel: "0 1px 0 0 rgba(255,255,255,0.03) inset, 0 12px 32px -16px rgba(0,0,0,0.6)",
        glow: "0 0 0 1px rgba(110,86,207,0.4), 0 0 24px -4px rgba(110,86,207,0.5)",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(4px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "tick-fill": {
          "0%": { transform: "scaleY(0.3)", opacity: "0.3" },
          "100%": { transform: "scaleY(1)", opacity: "1" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.35s ease-out both",
        "tick-fill": "tick-fill 0.4s ease-out both",
      },
    },
  },
  plugins: [],
};
export default config;
