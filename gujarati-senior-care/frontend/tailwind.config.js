/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          300: '#FCD34D',
          400: '#FBBF24',
          500: '#DAA520',
          600: '#B8860B',
          700: '#8B6914',
          800: '#6B4F12',
          900: '#4A3710',
        },
        maroon: {
          50: '#FDF2F2',
          100: '#F9E0E0',
          200: '#F2C1C1',
          300: '#E8A2A2',
          400: '#D47676',
          500: '#A0522D',
          600: '#8B3A3A',
          700: '#6B2020',
          800: '#4A1515',
          900: '#2E0A0A',
        },
        gold: {
          50: '#FFFDF0',
          100: '#FFF8CC',
          200: '#FFEF80',
          300: '#FFE633',
          400: '#FFD700',
          500: '#E6C200',
          600: '#B89E00',
          700: '#8A7A00',
          800: '#5C5600',
          900: '#2E3200',
        },
        cream: {
          50: '#FFFFF0',
          100: '#FFFDD0',
          200: '#FFF8DC',
          300: '#FAEBD7',
          400: '#F5DEB3',
          500: '#DEB887',
          600: '#C4A265',
          700: '#A0845C',
          800: '#7C6A4A',
          900: '#584838',
        },
      },
      fontFamily: {
        gujarati: ['Noto Sans Gujarati', 'sans-serif'],
        'gujarati-serif': ['Noto Serif Gujarati', 'serif'],
      },
      boxShadow: {
        'premium': '0 4px 20px rgba(218,165,32,0.15), 0 1px 3px rgba(0,0,0,0.1)',
        'premium-lg': '0 10px 40px rgba(218,165,32,0.12), 0 2px 8px rgba(0,0,0,0.08)',
        'glass': '0 8px 32px rgba(0,0,0,0.08)',
        'card': '0 2px 12px rgba(0,0,0,0.06)',
        'card-hover': '0 8px 30px rgba(218,165,32,0.12)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'shimmer': 'shimmer 2s infinite linear',
        'pulse-gold': 'pulseGold 2s infinite',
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
        },
        pulseGold: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(218,165,32,0.4)' },
          '50%': { boxShadow: '0 0 0 10px rgba(218,165,32,0)' },
        },
      },
    },
  },
  plugins: [],
}
