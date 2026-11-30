import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#08080a",
        surface: {
          1: "#0e0e12",
          2: "#14141a",
          3: "#1b1b22",
        },
        accent: {
          DEFAULT: "#ff3b1d",
          hover: "#ff6a3d",
          ink: "#08080a",
        },
        trade: {
          up: "#2fd38a",
          down: "#ff4d3a",
          warn: "#ffd27a",
          info: "#6aa8ff",
        },
        text: {
          DEFAULT: "#f3f1ea",
          secondary: "#c9c7be",
          muted: "#9a998f",
        },
      },
      fontFamily: {
        display: ["Anton", "Impact", "Arial Narrow", "sans-serif"],
        sans: ["Onest", "Inter", "Segoe UI", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      borderRadius: {
        pill: "999px",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "fade-in": "fadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(4px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
