/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        neon: {
          cyan: "#00ffff",
          purple: "#bf00ff",
          lime: "#bfff00",
          slate: "#7a7a7a",
          white: "#ffffff",
        },
        base: {
          dark: "#0a0a0a",
          light: "#f5f5f5",
        },
      },
      boxShadow: {
        neon: "0 0 15px var(--tw-shadow-color), 0 0 30px var(--tw-shadow-color)",
        soft: "0 2px 10px rgba(0,0,0,0.3)",
      },
      backdropBlur: {
        xs: "2px",
        md: "12px",
        xl: "20px",
      },
      animation: {
        fadeIn: "fadeIn 0.5s ease-in-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: 0, transform: "translateY(10px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
