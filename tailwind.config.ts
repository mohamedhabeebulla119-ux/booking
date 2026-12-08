import type { Config } from "tailwindcss";

/**
 * HotelBos design tokens — one pink accent on pure white.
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
          50: "#FDF2F6",
          100: "#FCE7EF",
          200: "#F9CFDF",
          300: "#F4A7C3",
          400: "#EB6F9C",
          500: "#E0457F",
          600: "#D6336C", // primary — white text on this passes WCAG AA
          700: "#B82A5C",
          800: "#96244D",
          900: "#7A2142",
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
