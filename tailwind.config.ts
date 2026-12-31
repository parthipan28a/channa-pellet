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
        // "Midnight Lagoon" storefront palette
        night: {
          950: "#030F11",
          900: "#05181B",
          800: "#082326",
          700: "#0D3134",
          600: "#134347",
          500: "#1C5A5E",
          400: "#2C7478",
        },
        brass: {
          50: "#FBF5E6",
          100: "#F7ECD1",
          200: "#F0DBA4",
          300: "#EBC873",
          400: "#E3AC45",
          500: "#D5952B",
          600: "#B1761D",
          700: "#865716",
        },
        ivory: {
          50: "#FDFBF6",
          100: "#F8F4EA",
          200: "#F1E9D8",
          300: "#E5D9BF",
          400: "#CDBDA0",
          500: "#A8957A",
        },
        lagoon: {
          400: "#4CBFCB",
          500: "#2FA5B2",
          600: "#1F828F",
        },
        // Legacy tokens kept so the admin console styles keep working.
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
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
      },
      boxShadow: {
        soft: "0 24px 60px -30px rgba(3, 15, 17, 0.35)",
        card: "0 30px 70px -38px rgba(8, 35, 38, 0.45)",
        glow: "0 0 0 1px rgba(227, 172, 69, 0.22), 0 30px 80px -28px rgba(227, 172, 69, 0.35)",
        "glow-teal": "0 0 0 1px rgba(76, 191, 203, 0.18), 0 30px 80px -34px rgba(76, 191, 203, 0.3)",
      },
      backgroundImage: {
        "aquatic-radial":
          "radial-gradient(circle at 50% 20%, rgba(214, 166, 60, 0.12), transparent 70%)",
        "aquatic-glow":
          "radial-gradient(ellipse at bottom, rgba(23, 61, 43, 0.14), transparent 75%)",
        "card-gradient":
          "linear-gradient(135deg, rgba(255, 255, 255, 0.96) 0%, rgba(245, 240, 228, 0.98) 100%)",
        "brass-gradient":
          "linear-gradient(135deg, #F3D18A 0%, #E3AC45 45%, #C88822 100%)",
        "night-gradient":
          "radial-gradient(120% 120% at 15% 0%, #0D3134 0%, #05181B 45%, #030F11 100%)",
      },
      transitionTimingFunction: {
        smooth: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        floatSoft: {
          "0%, 100%": { transform: "translateY(0) rotate(0deg)" },
          "50%": { transform: "translateY(-16px) rotate(-1.2deg)" },
        },
        pulseSubtle: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.75" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        aurora: {
          "0%, 100%": { transform: "translate3d(0, 0, 0) scale(1)", opacity: "0.55" },
          "33%": { transform: "translate3d(6%, -8%, 0) scale(1.12)", opacity: "0.8" },
          "66%": { transform: "translate3d(-5%, 6%, 0) scale(0.95)", opacity: "0.5" },
        },
        bubbleRise: {
          "0%": { transform: "translateY(0) translateX(0) scale(0.6)", opacity: "0" },
          "12%": { opacity: "0.7" },
          "100%": { transform: "translateY(-88vh) translateX(26px) scale(1.05)", opacity: "0" },
        },
        spinSlow: {
          from: { transform: "rotate(0deg)" },
          to: { transform: "rotate(360deg)" },
        },
        shimmer: {
          "0%": { transform: "translateX(-120%) skewX(-18deg)" },
          "100%": { transform: "translateX(220%) skewX(-18deg)" },
        },
        pulseRing: {
          "0%": { transform: "scale(0.82)", opacity: "0.55" },
          "100%": { transform: "scale(1.35)", opacity: "0" },
        },
        fadeDown: {
          "0%": { opacity: "0", transform: "translateY(-10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(18px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        popIn: {
          "0%": { opacity: "0", transform: "scale(0.96) translateY(-6px)" },
          "100%": { opacity: "1", transform: "scale(1) translateY(0)" },
        },
        gradientPan: {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        barGrow: {
          "0%": { width: "0%" },
        },
        drawerIn: {
          "0%": { transform: "translateX(100%)" },
          "100%": { transform: "translateX(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
      animation: {
        "float-slow": "float 6s ease-in-out infinite",
        "float-soft": "floatSoft 7s ease-in-out infinite",
        "pulse-subtle": "pulseSubtle 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        marquee: "marquee 32s linear infinite",
        "marquee-slow": "marquee 55s linear infinite",
        aurora: "aurora 16s ease-in-out infinite",
        bubble: "bubbleRise 14s linear infinite",
        "spin-slow": "spinSlow 26s linear infinite",
        "spin-slower": "spinSlow 60s linear infinite",
        shimmer: "shimmer 2.8s ease-in-out infinite",
        "pulse-ring": "pulseRing 3.4s cubic-bezier(0.22, 1, 0.36, 1) infinite",
        "fade-down": "fadeDown 0.35s cubic-bezier(0.22, 1, 0.36, 1) both",
        "fade-up": "fadeUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) both",
        "pop-in": "popIn 0.25s cubic-bezier(0.22, 1, 0.36, 1) both",
        "gradient-pan": "gradientPan 8s ease-in-out infinite",
        "bar-grow": "barGrow 1.3s cubic-bezier(0.22, 1, 0.36, 1) both",
        "drawer-in": "drawerIn 0.45s cubic-bezier(0.22, 1, 0.36, 1) both",
        "fade-in": "fadeIn 0.3s ease both",
      },
    },
  },
  plugins: [],
} satisfies Config;
