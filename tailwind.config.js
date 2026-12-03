/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        // Two meaningful background steps — not four near-identical navies
        surface: {
          base: '#0a0a0a',   // page root
          raised: '#141414', // cards, panels
          overlay: '#1a1a1a', // modals, dropdowns
          muted: '#222222',  // hover states, dividers
        },
        brand: {
          red: '#e50914',    // primary CTA — single accent color
          'red-hover': '#f6121d',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.15s ease-out',
        shimmer: 'shimmer 1.5s infinite',
      },
      keyframes: {
        fadeIn: { from: { opacity: 0, transform: 'translateY(4px)' }, to: { opacity: 1, transform: 'none' } },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
      },
    },
  },
  plugins: [],
};
