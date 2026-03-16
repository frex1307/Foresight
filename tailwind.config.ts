import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
        display: ["var(--font-display)", "sans-serif"],
      },
      colors: {
        brand: {
          50:  "#f0f4ff",
          100: "#dde6ff",
          200: "#c3d0ff",
          300: "#9db0ff",
          400: "#7585ff",
          500: "#5B5FEF",
          600: "#4540e0",
          700: "#3930c7",
          800: "#3029a1",
          900: "#2c277f",
          950: "#1a1849",
        },
        surface: {
          DEFAULT: "#0d0d12",
          50: "#fafafa",
          100: "#f4f4f6",
          200: "#e8e8ed",
          300: "#d1d1db",
          400: "#9898a8",
          500: "#6b6b7e",
          600: "#3d3d50",
          700: "#252535",
          800: "#16161f",
          900: "#0d0d12",
          950: "#07070c",
        },
      },
      animation: {
        "fade-up": "fadeUp 0.5s ease forwards",
        "fade-in": "fadeIn 0.4s ease forwards",
        "pulse-slow": "pulse 3s ease-in-out infinite",
      },
      keyframes: {
        fadeUp: {
          from: { opacity: "0", transform: "translateY(16px)" },
          to:   { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          from: { opacity: "0" },
          to:   { opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
