/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Prompt"', 'system-ui', 'sans-serif'],
      },
      colors: {
        cream: '#FFF9F0',
        gold: '#F5B700',
        thaiRed: '#E63946',
        thaiTeal: '#2A9D8F',
        thaiNavy: '#1D3557',
      },
    },
  },
  plugins: [],
};
