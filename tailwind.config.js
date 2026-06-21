/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        gold: {
          50:  '#fefce8',
          100: '#fef9c3',
          200: '#fef08a',
          300: '#fde047',
          400: '#facc15',
          500: '#b8860b',
          600: '#a07818',
          700: '#8b6914',
          800: '#6b4f0f',
          900: '#4a360a',
        },
        olive: {
          50:  '#f9faf0',
          100: '#f0f2dc',
          200: '#dfe3b3',
          300: '#c9ce82',
          400: '#b2b854',
          500: '#5a6e2a',
          600: '#4a5c22',
          700: '#3a4a1a',
          800: '#2c3814',
          900: '#1e270d',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans:  ['"Inter"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
