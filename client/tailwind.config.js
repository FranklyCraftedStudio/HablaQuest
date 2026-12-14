/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        coral: {
          50: '#fff5f3',
          100: '#ffe6e1',
          200: '#ffd0c7',
          500: '#f97066',
          600: '#e04f44',
          900: '#4a1815',
        },
      },
    },
  },
  plugins: [],
};
