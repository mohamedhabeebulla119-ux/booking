import type { Config } from "tailwindcss";

/**
 * HotellBos design tokens for pink, orange and white.
 * Use `brand-*` for primary actions, `sunset-*` for booking accents, and `neutral-*` for text,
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
        sunset: {
          DEFAULT: "#FF932E",
          hover: "#FFAD60",
          ink: "#301607",
        },
        "warm-white": "#FFFCFA",
        brand: {
          50: "#FFF1F5",
          100: "#F9D7E1",
          200: "#F2B4C6",
          300: "#E98DA6",
          400: "#DB597B",
          500: "#E52250",
          600: "#C31847", // primary — white text on this passes WCAG AA
          700: "#A3123B",
          800: "#851033",
          900: "#620E29",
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
