/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    fontSize: {
      xs: ['12px', { lineHeight: '1.5' }],
      sm: ['14px', { lineHeight: '1.5' }],
      base: ['16px', { lineHeight: '1.5' }],
      lg: ['18px', { lineHeight: '1.35' }],
      xl: ['22px', { lineHeight: '1.2' }],
      '2xl': ['28px', { lineHeight: '1.15' }],
      '3xl': ['36px', { lineHeight: '1.1' }],
    },
    extend: {
      colors: {
        chc: {
          teal: '#0E7C86',
          'teal-dark': '#0A5C64',
          'teal-ribbon': '#44AEAE',
          'teal-light': '#EBF5F6',
          'teal-subtle': '#F0F8F9',
          yellow: '#F2B01E',
          'yellow-dark': '#D9980B',
          'yellow-light': '#FEF7E6',
          red: '#E03A5C',
          'red-dark': '#C92B4B',
          'red-light': '#FDECEF',
          surface: '#F4F6F8',
          card: '#FFFFFF',
          border: '#E5E7EB',
          text: '#1F2937',
          muted: '#64748B',
        },
      },
      fontFamily: {
        heading: ['Bricolage Grotesque', 'Catamaran', 'Noto Sans Tamil', 'sans-serif'],
        body: ['Catamaran', 'Noto Sans Tamil', 'sans-serif'],
        sans: ['Catamaran', 'Noto Sans Tamil', 'sans-serif'],
      },
      borderRadius: {
        DEFAULT: '8px',
        sm: '6px',
        md: '8px',
        lg: '12px',
        xl: '16px',
        '2xl': '20px',
        full: '9999px',
      },
      boxShadow: {
        soft: '0 1px 3px rgba(0, 0, 0, 0.04), 0 1px 2px rgba(0, 0, 0, 0.02)',
        medium: '0 4px 14px -2px rgba(14, 124, 134, 0.08), 0 2px 6px -1px rgba(0, 0, 0, 0.04)',
        raised: '0 12px 28px -4px rgba(14, 124, 134, 0.14), 0 4px 10px -2px rgba(0, 0, 0, 0.05)',
        teal: '0 4px 16px -2px rgba(14, 124, 134, 0.25)',
        yellow: '0 4px 16px -2px rgba(242, 176, 30, 0.35)',
      },
    },
  },
  plugins: [],
};
