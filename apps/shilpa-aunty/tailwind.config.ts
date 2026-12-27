import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        burgundy: {
          50: '#FDF2F4',
          100: '#FBE4E9',
          200: '#F4C1CE',
          300: '#E892A9',
          400: '#D45779',
          500: '#B02E53',
          600: '#8B1E3F',
          700: '#721734',
          800: '#5A1229',
          900: '#3D0C1C',
          950: '#260711',
        },
        gold: {
          100: '#FAF1D6',
          200: '#F2DE9E',
          300: '#E6C665',
          400: '#D4AF37',
          500: '#B89222',
          600: '#927119',
        },
        cream: {
          50: '#FFFDF9',
          100: '#FCF6EC',
          200: '#F6EADB',
          300: '#EAD8C3',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
      },
      boxShadow: {
        soft: '0 8px 30px -12px rgba(139, 30, 63, 0.16)',
        gold: '0 0 0 1px rgba(212, 175, 55, 0.35), 0 10px 28px -10px rgba(212, 175, 55, 0.25)',
      },
    },
  },
  plugins: [],
};

export default config;
