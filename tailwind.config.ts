import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        plum: { 50: "#FAF2F7", 100: "#F3E4EE", 200: "#E4C6D9", 300: "#C996B5", 500: "#8E2D6E", 600: "#741A59", 700: "#5B1046", 800: "#4A0C3A", 900: "#360829" },
        ivory: "#FBF8F3",
        sand: { DEFAULT: "#F3ECE2", 200: "#EAE0D2", 300: "#DDCFBC" },
        gold: { DEFAULT: "#A9864F", light: "#D8C29E", dark: "#86683A" },
        ink: { DEFAULT: "#2B1B25", soft: "#5E4D57", muted: "#8A7A83" },
        blush: "#EBD6D6",
        sage: "#66765A",
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        latin: ["var(--font-latin)", "serif"],
      },
      borderRadius: { arch: "999px 999px 24px 24px" },
      boxShadow: {
        soft: "0 1px 2px rgba(54,8,41,.04), 0 8px 24px -12px rgba(54,8,41,.14)",
        lift: "0 2px 4px rgba(54,8,41,.05), 0 24px 48px -20px rgba(54,8,41,.28)",
      },
      keyframes: {
        rise: { from: { opacity: "0", transform: "translateY(14px)" }, to: { opacity: "1", transform: "none" } },
        fade: { from: { opacity: "0" }, to: { opacity: "1" } },
        drawer: { from: { transform: "translateX(-100%)" }, to: { transform: "none" } },
        drawerR: { from: { transform: "translateX(100%)" }, to: { transform: "none" } },
        toast: { from: { opacity: "0", transform: "translateY(12px) scale(.98)" }, to: { opacity: "1", transform: "none" } },
        shimmer: { from: { backgroundPosition: "-400px 0" }, to: { backgroundPosition: "400px 0" } },
      },
      animation: {
        rise: "rise .7s cubic-bezier(.2,.7,.2,1) both",
        fade: "fade .5s ease both",
        drawer: "drawer .35s cubic-bezier(.2,.7,.2,1) both",
        drawerR: "drawerR .35s cubic-bezier(.2,.7,.2,1) both",
        toast: "toast .35s cubic-bezier(.2,.7,.2,1) both",
        shimmer: "shimmer 1.4s linear infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
