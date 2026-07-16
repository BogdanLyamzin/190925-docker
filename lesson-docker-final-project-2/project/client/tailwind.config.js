/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#171717',
        paper: '#fafafa',
        brand: '#e84a7f',
        mint: '#3fbf9f',
        amber: '#f4b942'
      }
    }
  },
  plugins: []
};
