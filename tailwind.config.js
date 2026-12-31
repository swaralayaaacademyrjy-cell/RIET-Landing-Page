/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        riet: {
          green: '#0B8738',
          navy: '#1E3A8A',
          gold: '#D6A53B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 18px 55px -30px rgba(30, 58, 138, 0.22)',
      },
    },
  },
  plugins: [],
}
