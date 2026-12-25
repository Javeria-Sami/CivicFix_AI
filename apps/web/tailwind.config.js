/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cfx: {
          white: '#FFFFFF',
          canvas: '#F4F7FA',
          navy: '#142B45',
          emerald: '#16845B',
          'emerald-hover': '#126B49',
          'pale-green': '#E9F4EF',
          body: '#344054',
          amber: '#F0B429',
          red: '#D94B4B',
          border: '#E7EDF2',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        card: '14px',
      },
    },
  },
  plugins: [],
}
