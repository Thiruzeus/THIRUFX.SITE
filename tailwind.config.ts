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
        bg: "#080A0F",
        sidebar: "#0B0E14",
        panel: "#10141D",
        surface: {
          1: "#10141D",
          2: "#151A24",
          3: "#1C2331",
        },
        border: "#242B38",
        line: "#242B38",
        accent: {
          DEFAULT: "#E53935",
          hover: "#EF5350",
          ink: "#FFFFFF",
        },
        trade: {
          up: "#16C784",
          down: "#EA3943",
          warn: "#F59E0B",
          info: "#3B82F6",
        },
        text: {
          DEFAULT: "#E8EDF5",
          secondary: "#8B95A7",
          muted: "#8B95A7",
        },
      },
      fontFamily: {
        display: ["Anton", "Impact", "Arial Narrow", "sans-serif"],
        sans: ["Onest", "Inter", "Segoe UI", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      borderRadius: {
        sm: "3px",
        DEFAULT: "4px",
        md: "6px",
        lg: "8px",
      },
      animation: {
        "fade-in": "fadeIn 0.15s cubic-bezier(0.16, 1, 0.3, 1)",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
