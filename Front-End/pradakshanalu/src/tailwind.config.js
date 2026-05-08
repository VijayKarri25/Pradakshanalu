/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        devotional: ['"Yatra One"', 'serif'], 
      },
      colors: {
        saffron: {
          50: '#fff7ed',
          100: '#ffecd2',
          200: '#ffdb99',
          300: '#ffc966',
          400: '#ffb633',
          500: '#ffa31a',
          600: '#ff8c00',
          700: '#e07800',
          800: '#c56200',
          900: '#a14d00',
        },
        maroon: {
          50: '#fdf2f2',
          100: '#fce4e4',
          500: '#8b0000',
          600: '#6b0000',
          700: '#4a0000',
          900: '#2b0000',
        },
        cream: '#FFFDF5', 
      },
      boxShadow: {
        'glow-saffron': '0 0 20px rgba(255, 140, 0, 0.35)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.08)',
        'card': '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 10px 15px -3px rgba(0, 0, 0, 0.05)',
        'float': '0 20px 40px -10px rgba(255, 140, 0, 0.2)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'shimmer': 'shimmer 2.5s linear infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        }
      }
    },
  },
  plugins: [],
}