/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0fdf4', 100: '#dcfce7', 200: '#bbf7d0', 300: '#86efac',
          400: '#4ade80', 500: '#22c55e', 600: '#16a34a', 700: '#15803d',
          800: '#166534', 900: '#14532d', 950: '#052e16'
        },
        earth: {
          50: '#fdf8f0', 100: '#faefd9', 200: '#f4dca9', 300: '#ecc46e',
          400: '#e4a83a', 500: '#d4871f', 600: '#b96516', 700: '#974914',
          800: '#7b3b16', 900: '#653214'
        },
        agri: { green: '#2d6a4f', gold: '#d4a017', soil: '#8b5e3c', sky: '#48cae4' }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['Outfit', 'Inter', 'sans-serif']
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'ticker': 'ticker 30s linear infinite'
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { transform: 'translateY(20px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
        ticker: { '0%': { transform: 'translateX(100%)' }, '100%': { transform: 'translateX(-100%)' } }
      },
      backdropBlur: { xs: '2px' },
      boxShadow: {
        'glow-green': '0 0 20px rgba(34, 197, 94, 0.3)',
        'glow-gold': '0 0 20px rgba(212, 160, 23, 0.3)',
        'card': '0 4px 24px rgba(0,0,0,0.08)'
      }
    }
  },
  plugins: []
}
