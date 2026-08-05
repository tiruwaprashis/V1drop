/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#0A0D13',
          900: '#0F131B',
          800: '#151A24',
          700: '#1C222F',
          600: '#262E3D',
          500: '#3A4457',
        },
        bone: {
          100: '#F5F3ED',
          200: '#E8E4D9',
          300: '#C9C4B6',
        },
        amber: {
          400: '#FFB067',
          500: '#FF8A3D',
          600: '#E86F22',
        },
        violet: {
          400: '#8C7CFF',
          500: '#7357FF',
          600: '#5B3FE0',
        },
        tuner: {
          500: '#3ED598',
        },
        flag: {
          500: '#FF5D5D',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(255,138,61,0.15), 0 8px 30px rgba(255,138,61,0.08)',
        panel: '0 1px 0 rgba(255,255,255,0.04) inset, 0 20px 40px -20px rgba(0,0,0,0.6)',
      },
      keyframes: {
        eq: {
          '0%, 100%': { transform: 'scaleY(0.3)' },
          '50%': { transform: 'scaleY(1)' },
        },
        rise: {
          '0%': { opacity: 0, transform: 'translateY(10px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
      },
      animation: {
        eq1: 'eq 0.9s ease-in-out infinite',
        eq2: 'eq 1.3s ease-in-out infinite 0.15s',
        eq3: 'eq 0.7s ease-in-out infinite 0.3s',
        eq4: 'eq 1.1s ease-in-out infinite 0.05s',
        rise: 'rise 0.5s ease-out both',
      },
    },
  },
  plugins: [],
};
