/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'deep-navy': '#071A2B',
        'midnight-blue': '#0B2438',
        'dark-purple': '#24104F',
        'electric-cyan': '#00D9D9',
        'neon-blue': '#2E8CFF',
        'violet-accent': '#8B3DFF',
        'soft-white': '#F5F7FA',
        'muted-gray': '#A8B3BF',
      },
    },
  },
  plugins: [],
}
