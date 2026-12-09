/** @type {import('tailwindcss').Config} */
// LifeLink theme - the same red / navy / blush palette as the original HTML pages.
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#fff4f5",   // blush background
          100: "#ffe7e9",
          200: "#fad5d8",
          300: "#f3a9ae",
          400: "#e86a6f",
          500: "#d93636",  // primary red (buttons, logo)
          600: "#c9342f",
          700: "#b91f1f",
          800: "#8f1717",
          900: "#5f1010",
        },
        navy: {
          DEFAULT: "#14213d", // original navbar colour
          light: "#17213a",
          soft: "#596174",
        },
      },
      fontFamily: {
        sans: ["Inter", "Arial", "sans-serif"],
        display: ["Poppins", "Arial", "sans-serif"],
      },
      backgroundImage: {
        blush: "linear-gradient(135deg, #fff4f5 0%, #ffe7e9 40%, #fad5d8 100%)",
        "brand-gradient": "linear-gradient(135deg, #e63946 0%, #c1121f 100%)",
      },
      boxShadow: {
        card: "0 10px 30px -12px rgba(217, 54, 54, 0.18)",
        soft: "0 4px 18px rgba(20, 33, 61, 0.06)",
      },
      keyframes: {
        "fade-up": { "0%": { opacity: 0, transform: "translateY(12px)" }, "100%": { opacity: 1, transform: "translateY(0)" } },
        heartbeat: { "0%,100%": { transform: "scale(1)" }, "15%": { transform: "scale(1.15)" }, "30%": { transform: "scale(1)" }, "45%": { transform: "scale(1.1)" } },
      },
      animation: {
        "fade-up": "fade-up .45s ease-out both",
        heartbeat: "heartbeat 1.6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
