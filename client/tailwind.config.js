/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FFFBF5',
        'cream-dark': '#F7EFE4',
        maroon: '#4A1525',
        'maroon-light': '#6B2237',
        gold: '#C9A24D',
        coral: '#E86A58',
        charcoal: '#2D2426',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
