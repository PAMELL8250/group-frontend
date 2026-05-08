/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0fdf4',
          500: '#166534',
          600: '#14532d',
          700: '#052e16',
        },
        accent: '#4ade80',
      }
    },
  },
  plugins: [],
}