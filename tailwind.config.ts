import type { Config } from "tailwindcss";

export default {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        aquatic: {
          950: "#020408", // Almost pitch black deep abyss
          900: "#050b14", // Deep ocean navy
          850: "#091424", // Surface deep navy
          800: "#0f1d35", // Card dark navy
          700: "#172b4d", // Border / muted navy
          600: "#1e3a66",
          500: "#0284c7",
          400: "#06b6d4", // Vibrant cyan
          300: "#22d3ee",
          200: "#67e8f9",
          100: "#cffafe",
          50: "#ecfeff",
        },
        aqua: {
          neon: "#00E5FF",
          glow: "#00f0ff",
          dark: "#0099b8",
        },
        gold: {
          400: "#FBBF24",
          500: "#F59E0B",
          600: "#D97706",
          accent: "#FFD166",
        },
      },
      backgroundImage: {
        "aquatic-radial": "radial-gradient(circle at 50% 20%, rgba(0, 229, 255, 0.15), transparent 70%)",
        "aquatic-glow": "radial-gradient(ellipse at bottom, rgba(6, 182, 212, 0.18), transparent 75%)",
        "card-gradient": "linear-gradient(135deg, rgba(15, 29, 53, 0.8) 0%, rgba(9, 20, 36, 0.95) 100%)",
      },
      animation: {
        "float-slow": "float 6s ease-in-out infinite",
        "pulse-subtle": "pulseSubtle 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "water-flow": "waterFlow 12s linear infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        pulseSubtle: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.85" },
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
