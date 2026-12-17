import type { Config } from "tailwindcss";

/**
 * HotelBos design tokens — one blue accent on pure white.
 * Use `brand-*` for anything interactive or highlighted, `neutral-*` for text,
 * borders and surfaces. Semantic colours (emerald = success, amber = warning,
 * red = error) are only for status messages and badges.
 */
const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#EFF7FF",
          100: "#DFEFFF",
          200: "#B9DDFF",
          300: "#88C4FF",
          400: "#4FA4FF",
          500: "#1885F6",
          600: "#006CE4", // primary — white text on this passes WCAG AA
          700: "#0057B8",
          800: "#00458F",
          900: "#00366F",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Arial", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
