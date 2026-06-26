/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  "#eef4ff",
          100: "#d9e6ff",
          500: "#3b6fed",
          600: "#2f59d4",
          700: "#2647ab",
        },
      },
    },
  },
  plugins: [],
}