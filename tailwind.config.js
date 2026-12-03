/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        streamify: {
          base: '#060913',
          panel: '#0D1326',
          sidebar: '#0A0F1D',
          inset: '#121A2F',
        },
      },
    },
  },
  plugins: [],
};
