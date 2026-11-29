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
          bg: '#FFFDF9',          // Warm milk / soft cream background
          surface: '#FFFFFF',
          warm: '#FDF3E7',        // Soft pastel amber
          warmDark: '#F7E3C8',
          primary: '#F07A48',     // Warm terracotta / sunset orange (high contrast)
          primaryLight: '#FFA47D',
          primarySoft: '#FFF0E8', // Pastel peach card bg
          secondary: '#4D8AB5',   // Gentle soft ocean blue
          secondaryLight: '#7EAFCE',
          secondarySoft: '#EBF4FA',// Pastel sky card bg
          success: '#3A9659',     // Calm sage green
          successSoft: '#EDF7F0', // Pastel mint card bg
          danger: '#D94242',      // Warm coral red
          dangerSoft: '#FDF0F0',  // Pastel rose card bg
          text: '#26201B',        // Deep warm graphite (accessible contrast)
          muted: '#6E645A',       // Warm accessible gray
          card: '#FFFFFF',
          border: '#EFE3D5',      // Very gentle border
        },
      },
      fontFamily: {
        sans: ['Inter', 'Noto Sans Devanagari', 'sans-serif'],
        hindi: ['Noto Sans Devanagari', 'sans-serif'],
      },
      boxShadow: {
        gentle: '0 4px 18px -2px rgba(240, 122, 72, 0.08), 0 2px 6px -1px rgba(0, 0, 0, 0.02)',
        'gentle-lg': '0 10px 25px -3px rgba(240, 122, 72, 0.12), 0 4px 10px -2px rgba(0, 0, 0, 0.03)',
        'gentle-card': '0 2px 12px rgba(90, 60, 40, 0.05)',
      },
      borderRadius: {
        '2xl': '16px',
        '3xl': '24px',
        '4xl': '32px',
      },
      minHeight: {
        'touch': '48px',
        'touch-lg': '56px',
        'touch-xl': '64px',
      },
      animation: {
        'pulse-ring': 'pulse-ring 2s ease-in-out infinite',
        'bounce-slow': 'bounce 2.5s infinite',
      },
      keyframes: {
        'pulse-ring': {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.08)', opacity: '0.85' },
        },
      },
    },
  },
  plugins: [],
};
