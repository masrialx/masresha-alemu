import type { Config } from "tailwindcss";

// Colours are CSS variables (see app/globals.css), so both themes share one set of classes.
const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}"],
  darkMode: ["selector", '[data-theme="dark"]'],
  theme: {
    extend: {
      screens: { stage: "900px" },
      colors: {
        ground: token("ground"),
        surface: token("surface"),
        ink: token("ink"),
        soft: token("soft"),
        line: token("line"),
        accent: token("accent"),
        "accent-text": token("accent-text"),
        red: token("red"),
        "red-text": token("red-text"),
        btn: token("btn"),
        btntext: token("btn-text"),
      },
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        lift: "0 1px 0 rgb(255 255 255 / 0.06) inset, 0 18px 40px -22px rgb(23 30 71 / 0.35)",
      },
    },
  },
  plugins: [],
} satisfies Config;
