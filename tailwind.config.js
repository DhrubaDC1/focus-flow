/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cyber: {
          black: '#050505',
          green: '#39ff14',
          pink: '#ff00ff',
          cyan: '#00ffff',
          dark: '#0a0a0a'
        },
        primary: {
           500: '#39ff14', // Override primary for backward compatibility if needed, but prefer 'cyber.green'
           600: '#32d913',
        }
      },
      fontFamily: {
        display: ['Orbitron', 'sans-serif'],
        mono: ['Share Tech Mono', 'monospace'],
        body: ['Share Tech Mono', 'monospace'],
      },
      backgroundImage: {
        'grid-pattern': "linear-gradient(to right, #111 1px, transparent 1px), linear-gradient(to bottom, #111 1px, transparent 1px)",
      }
    },
  },
  plugins: [],
}
