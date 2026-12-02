/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#09090b",
        panel: "#141416",
        border: "#27272a",
        accent: "#e4e4e7",
        muted: "#71717a",
        silver: "#a1a1aa",
      },
      fontFamily: {
        sans: ["var(--font-inter)"],
        brand: ["var(--font-rajdhani)"],
      },
    },
  },
  plugins: [],
};
