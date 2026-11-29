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
        saathi: {
          bg: '#FFF8F0',
          warm: '#F5E6D3',
          primary: '#E8734A',
          primaryLight: '#F4A07A',
          secondary: '#5B8DB8',
          secondaryLight: '#89B4D4',
          success: '#5B9E5B',
          danger: '#D94040',
          text: '#2D2D2D',
          muted: '#6B6B6B',
          card: '#FFFFFF',
          border: '#E8D5C4',
        },
      },
      fontFamily: {
        hindi: ['Noto Sans Devanagari', 'sans-serif'],
      },
      fontSize: {
        xs: ['22px', { lineHeight: '1.5' }],
        sm: ['22px', { lineHeight: '1.5' }],
        base: ['22px', { lineHeight: '1.5' }],
        lg: ['24px', { lineHeight: '1.5' }],
        xl: ['26px', { lineHeight: '1.4' }],
        '2xl': ['28px', { lineHeight: '1.3' }],
        '3xl': ['32px', { lineHeight: '1.3' }],
        '4xl': ['38px', { lineHeight: '1.2' }],
        '5xl': ['44px', { lineHeight: '1.1' }],
        'xl-safe': ['26px', { lineHeight: '1.4' }],
        '2xl-safe': ['28px', { lineHeight: '1.3' }],
        '3xl-safe': ['32px', { lineHeight: '1.3' }],
        '4xl-safe': ['38px', { lineHeight: '1.2' }],
      },
      minHeight: {
        'touch': '64px',
      },
      animation: {
        'pulse-ring': 'pulse-ring 1.5s ease-in-out infinite',
        'wave': 'wave 1.2s ease-in-out infinite',
        'bounce-slow': 'bounce 2s infinite',
      },
      keyframes: {
        'pulse-ring': {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.15)', opacity: '0.7' },
        },
        'wave': {
          '0%, 100%': { transform: 'scaleY(0.5)' },
          '50%': { transform: 'scaleY(1.5)' },
        },
      },
    },
  },
  plugins: [],
};
