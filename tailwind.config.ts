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
          950: "#173D2B",
          900: "#1D4B35",
          850: "#F5F0E4",
          800: "#FFFFFF",
          700: "#D8CFB9",
          600: "#493B2D",
          500: "#D6A63C",
          400: "#D6A63C",
          300: "#E2C46E",
          200: "#E9DFC5",
          100: "#F5F0E4",
          50: "#FFFFFF",
        },
        aqua: {
          neon: "#D6A63C",
          glow: "#D6A63C",
          dark: "#493B2D",
        },
        gold: {
          400: "#D6A63C",
          500: "#D6A63C",
          600: "#A77C22",
          accent: "#E2C46E",
        },
      },
      backgroundImage: {
        "aquatic-radial": "radial-gradient(circle at 50% 20%, rgba(214, 166, 60, 0.12), transparent 70%)",
        "aquatic-glow": "radial-gradient(ellipse at bottom, rgba(23, 61, 43, 0.14), transparent 75%)",
        "card-gradient": "linear-gradient(135deg, rgba(255, 255, 255, 0.96) 0%, rgba(245, 240, 228, 0.98) 100%)",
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
