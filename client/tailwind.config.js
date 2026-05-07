/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: { 50:'#eef4ff',100:'#d9e6ff',200:'#bcd4ff',300:'#8eb8ff',400:'#5994ff',500:'#1a4f8a',600:'#163f6e',700:'#0f2d52',800:'#0a1f3a',900:'#060f1d' },
        accent: { 50:'#f0fdf9',100:'#ccfbef',200:'#99f6e0',300:'#5eead4',400:'#2dd4a8',500:'#0ea47a',600:'#0d8c68',700:'#0b7457',800:'#095c46',900:'#074435' },
        danger: { 50:'#fef2f2',100:'#fee2e2',200:'#fecaca',300:'#fca5a5',400:'#f87171',500:'#c0392b',600:'#a8321f',700:'#8b2718',800:'#6e1f12',900:'#52170d' },
        warn: { 50:'#fffbeb',100:'#fef3c7',200:'#fde68a',300:'#fcd34d',400:'#fbbf24',500:'#d97706',600:'#b45309',700:'#92400e',800:'#78350f',900:'#633112' },
        surface: { 50:'#fafcff',100:'#f0f4f8',200:'#e2e8f0',300:'#d1dce8',400:'#9aabb8',500:'#7a8ea0',600:'#5a6a7e',700:'#3d4f63',800:'#1a2535',900:'#0d1520' },
      },
      fontFamily: {
        sans: ["'DM Sans'", "'Inter'", "'Segoe UI'", 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'slide-right': 'slideRight 0.3s ease-out',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
        'scale-in': 'scaleIn 0.3s ease-out',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        slideUp: { '0%': { opacity: 0, transform: 'translateY(20px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        slideRight: { '0%': { opacity: 0, transform: 'translateX(-20px)' }, '100%': { opacity: 1, transform: 'translateX(0)' } },
        pulseSoft: { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.7 } },
        scaleIn: { '0%': { opacity: 0, transform: 'scale(0.95)' }, '100%': { opacity: 1, transform: 'scale(1)' } },
      },
      boxShadow: {
        'glass': '0 8px 32px rgba(0,0,0,0.08)',
        'glass-lg': '0 12px 48px rgba(0,0,0,0.12)',
        'glow-primary': '0 0 20px rgba(26,79,138,0.15)',
        'glow-accent': '0 0 20px rgba(14,164,122,0.15)',
        'glow-danger': '0 0 20px rgba(192,57,43,0.15)',
      },
    },
  },
  plugins: [],
};
