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
        // ── Core canvas ──────────────────────────────────────────────
        canvas: '#FBF7F1',      // warm off-white page background
        ink: '#2B2A33',         // deep ink for all primary text
        muted: '#6B6880',       // secondary text

        // ── 5-pastel palette ─────────────────────────────────────────
        peach: {
          DEFAULT: '#FDBA74',   // orange-300
          soft:    '#FFF5EC',   // peach surface tint
          dark:    '#EA8A3A',   // hover/active
        },
        butter: {
          DEFAULT: '#FDE68A',   // amber-200
          soft:    '#FFFBEB',   // butter surface tint
          dark:    '#D4A017',
        },
        sage: {
          DEFAULT: '#86EFAC',   // green-300
          soft:    '#F0FDF4',   // sage surface tint
          dark:    '#22C55E',
          ink:     '#166534',   // sage text on sage-soft
        },
        lavender: {
          DEFAULT: '#C4B5FD',   // violet-300
          soft:    '#F5F3FF',   // lavender surface tint
          dark:    '#7C3AED',
          ink:     '#4C1D95',   // lavender text on lavender-soft
        },
        powder: {
          DEFAULT: '#BAE6FD',   // sky-200
          soft:    '#F0F9FF',   // powder surface tint
          dark:    '#0EA5E9',
          ink:     '#075985',
        },
        coral: {
          DEFAULT: '#FCA5A5',   // red-300
          soft:    '#FFF1F2',   // coral surface tint
          dark:    '#EF4444',
          ink:     '#991B1B',
        },

        // ── Semantic ──────────────────────────────────────────────────
        success:  '#16A34A',
        'success-soft': '#F0FDF4',
        warning:  '#D97706',
        'warning-soft': '#FFFBEB',
        danger:   '#DC2626',
        'danger-soft':  '#FFF1F2',

        // ── Legacy aliases kept for backward compat ──────────────────
        saathi: {
          bg:           '#FBF7F1',
          surface:      '#FFFFFF',
          warm:         '#FDF3E7',
          warmDark:     '#F7E3C8',
          primary:      '#7C3AED',    // mapped to lavender-dark
          primaryLight: '#C4B5FD',
          primarySoft:  '#F5F3FF',
          secondary:    '#0EA5E9',    // mapped to powder-dark
          secondaryLight:'#BAE6FD',
          secondarySoft: '#F0F9FF',
          success:      '#16A34A',
          successSoft:  '#F0FDF4',
          danger:       '#DC2626',
          dangerSoft:   '#FFF1F2',
          text:         '#2B2A33',
          muted:        '#6B6880',
          card:         '#FFFFFF',
          border:       '#E8E0F0',
        },
      },

      fontFamily: {
        display: ['Nunito', 'system-ui', 'sans-serif'],
        sans:    ['Inter', 'Noto Sans Devanagari', 'system-ui', 'sans-serif'],
        hindi:   ['Noto Sans Devanagari', 'sans-serif'],
      },

      boxShadow: {
        // No border lines — use shadows + tonal fills
        'card':   '0 1px 3px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06)',
        'card-sm':'0 1px 2px rgba(0,0,0,0.03), 0 4px 12px rgba(0,0,0,0.05)',
        'sheet':  '0 24px 64px rgba(0,0,0,0.12)',
        'tab':    '0 -1px 24px rgba(0,0,0,0.06)',
        'orb':    '0 20px 60px rgba(196,181,253,0.4)',
        'orb-listen':'0 20px 60px rgba(196,181,253,0.65)',
        'sos':    '0 20px 60px rgba(252,165,165,0.5)',
        'btn':    '0 2px 8px rgba(0,0,0,0.08)',
        // Legacy aliases
        'gentle':       '0 4px 18px -2px rgba(0,0,0,0.06)',
        'gentle-lg':    '0 10px 25px -3px rgba(0,0,0,0.08)',
        'gentle-card':  '0 2px 12px rgba(0,0,0,0.05)',
      },

      borderRadius: {
        'xl':  '12px',
        '2xl': '16px',
        '3xl': '20px',
        '4xl': '28px',
        '5xl': '40px',
        'pill':'999px',
      },

      minHeight: {
        'touch':    '48px',
        'touch-lg': '56px',
        'touch-xl': '64px',
      },

      animation: {
        'orb-breathe':   'orb-breathe 3s ease-in-out infinite',
        'orb-listen':    'orb-listen 1.2s ease-in-out infinite',
        'wave-1':        'wave-ring 2.4s ease-out infinite',
        'wave-2':        'wave-ring 2.4s ease-out 0.6s infinite',
        'wave-3':        'wave-ring 2.4s ease-out 1.2s infinite',
        'gradient-shift':'gradient-shift 30s linear infinite',
        'page-enter':    'page-enter 0.22s cubic-bezier(0.16,1,0.3,1) forwards',
        'card-enter':    'card-enter 0.18s cubic-bezier(0.16,1,0.3,1) forwards',
        'slide-up':      'slide-up 0.22s cubic-bezier(0.16,1,0.3,1) forwards',
        'fade-in':       'fade-in 0.18s ease forwards',
        'spin-slow':     'spin 2s linear infinite',
        // Legacy
        'pulse-ring':    'orb-breathe 3s ease-in-out infinite',
        'bounce-slow':   'bounce 2.5s infinite',
      },

      keyframes: {
        'orb-breathe': {
          '0%, 100%': { transform: 'scale(1)',    opacity: '0.9' },
          '50%':       { transform: 'scale(1.06)', opacity: '1'   },
        },
        'orb-listen': {
          '0%, 100%': { transform: 'scale(1)',    opacity: '1'   },
          '50%':       { transform: 'scale(1.12)', opacity: '0.95'},
        },
        'wave-ring': {
          '0%':   { transform: 'scale(1)',   opacity: '0.5' },
          '100%': { transform: 'scale(1.9)', opacity: '0'   },
        },
        'gradient-shift': {
          '0%':   { backgroundPosition: '0% 50%'   },
          '50%':  { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%'   },
        },
        'page-enter': {
          '0%':   { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)'   },
        },
        'card-enter': {
          '0%':   { opacity: '0', transform: 'scale(0.97) translateY(4px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)'      },
        },
        'slide-up': {
          '0%':   { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)'    },
        },
        'fade-in': {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },

      screens: {
        'xs': '375px',
        'sm': '480px',
      },
    },
  },
  plugins: [],
};
