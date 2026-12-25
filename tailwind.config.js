/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        marble: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        'sans-ui': ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        marble: {
          base: '#F6F8FB',
          white: '#FFFFFF',
        },
        porcelain: {
          DEFAULT: '#EBF0F6',
          wash: '#EBF0F6',
          tint: '#DDE6F1',
          border: '#D2DCE8',
        },
        cobalt: {
          DEFAULT: '#132540',
          deep: '#132540',
          royal: '#1E3A63',
          slate: '#43628A',
        },
        royal: '#1E3A63',
        antique: '#9B8663',
        'slate-ink': '#4C5D73',
      },
    },
  },
  plugins: [],
};