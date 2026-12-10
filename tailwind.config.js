/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        accent: '#ff9933',
        'accent-dark': '#cc5200',
        'accent-deep': '#ff5e00',
        'text-main': '#3d0c02',
        'text-brown': '#5a2200',
        saffron: {
          50: '#fff9f0',
          100: '#fff5e6',
          200: '#ffe0b2',
          300: '#ffcc80',
          400: '#ffb74d',
          500: '#ff9933',
          600: '#ff5e00',
          700: '#cc5200',
          800: '#a34000',
          900: '#3d0c02',
        },
        gold: {
          300: '#ffdd99',
          400: '#ffcc00',
          500: '#e6b800',
        },
      },
      fontFamily: {
        outfit: ['Outfit', 'sans-serif'],
        devanagari: ['Tiro Devanagari Hindi', 'Noto Sans Devanagari', 'sans-serif'],
        noto: ['Noto Sans', 'sans-serif'],
      },
      backgroundImage: {
        'saffron-gradient': 'linear-gradient(135deg, #fff5e6 0%, #ffcc00 100%)',
        'cta-gradient': 'linear-gradient(135deg, #ff9933, #ff5e00)',
        'blue-gradient': 'linear-gradient(135deg, #00d2ff 0%, #3a7bd5 100%)',
        'dark-cosmos': 'linear-gradient(180deg, #0a0a1a 0%, #1a1a2e 50%, #16213e 100%)',
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'float-delayed': 'float 6s ease-in-out -3s infinite',
        'pop-in': 'popIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) backwards',
        'scale-in': 'scaleIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        pulse: 'pulse 2s infinite',
        glow: 'glow 2s infinite alternate',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        popIn: {
          from: { opacity: '0', transform: 'scale(0.8)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        scaleIn: {
          from: { transform: 'scale(0.9)', opacity: '0' },
          to: { transform: 'scale(1)', opacity: '1' },
        },
        pulse: {
          '0%': { boxShadow: '0 0 0 0 rgba(255, 153, 51, 0.5)' },
          '70%': { boxShadow: '0 0 0 12px rgba(255, 153, 51, 0)' },
          '100%': { boxShadow: '0 0 0 0 rgba(255, 153, 51, 0)' },
        },
        glow: {
          from: { boxShadow: '0 0 10px rgba(0, 210, 255, 0.4)' },
          to: { boxShadow: '0 0 30px rgba(0, 210, 255, 0.8), 0 0 10px inset rgba(255,255,255,0.5)' },
        },
      },
      boxShadow: {
        'saffron-sm': '0 4px 15px rgba(255, 153, 51, 0.4)',
        'saffron-lg': '0 10px 30px rgba(255, 100, 0, 0.15)',
        'card': '0 10px 30px rgba(255, 100, 0, 0.15)',
        'name-card': '0 4px 12px rgba(0, 0, 0, 0.08)',
        'glow-blue': '0 10px 30px rgba(0, 210, 255, 0.5)',
      },
    },
  },
  plugins: [],
}
