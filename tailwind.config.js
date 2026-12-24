/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 950: '#050D1F', 900: '#081530', 800: '#0B1F3F', 700: '#12306A', 600: '#1B4180', 500: '#2D5AA8' },
        teal: { 50: '#E8FBF7', 100: '#C9F5EC', 200: '#9AEBDB', 300: '#5EDCC6', 400: '#2CC7AE', 500: '#14B09A', 600: '#0E8E7E', 700: '#0C7266' },
        ink: { DEFAULT: '#0B1F3F', soft: '#3B4D6B', mute: '#6B7C97' },
        paper: { DEFAULT: '#F4F7FB', line: '#E2E8F2' },
      },
      fontFamily: {
        display: ['Sora', 'system-ui', 'sans-serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(11,31,63,.04), 0 8px 24px -12px rgba(11,31,63,.12)',
        glow: '0 0 0 1px rgba(94,220,198,.25), 0 20px 50px -20px rgba(20,176,154,.45)',
      },
      keyframes: {
        rise: { '0%': { opacity: 0, transform: 'translateY(14px)' }, '100%': { opacity: 1, transform: 'none' } },
        pop: { '0%': { transform: 'scale(.96)', opacity: 0 }, '100%': { transform: 'none', opacity: 1 } },
        drift: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
        pulseRing: { '0%': { boxShadow: '0 0 0 0 rgba(94,220,198,.5)' }, '100%': { boxShadow: '0 0 0 14px rgba(94,220,198,0)' } },
      },
      animation: {
        rise: 'rise .5s cubic-bezier(.2,.7,.2,1) both',
        pop: 'pop .25s ease-out both',
        drift: 'drift 6s ease-in-out infinite',
        pulseRing: 'pulseRing 2s ease-out infinite',
      },
    },
  },
  plugins: [],
}
