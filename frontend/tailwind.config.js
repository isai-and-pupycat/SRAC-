/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        tinta: '#102033',
        oceano: '#0f4c81',
        celeste: '#d9edff',
        arena: '#f6f3ee',
        coral: '#ff7a59'
      },
      boxShadow: {
        suave: '0 22px 55px rgba(16, 32, 51, 0.14)'
      },
      fontFamily: {
        sans: ['"Segoe UI"', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};
