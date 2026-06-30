/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        'brand-bg': '#F7F5F2',        // Warm off-white
        'brand-sidebar': '#849C8A',   // Sage green
        'brand-card': '#2D3135',      // Warm dark slate (not pure black)
        'brand-accent': '#DE7C6B',    // Terracotta / Coral
        'brand-accent-hover': '#C66858'
      }
    },
  },
  plugins: [],
}