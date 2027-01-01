/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F7F6F2',
        surface: '#FFFFFF',
        ink: {
          DEFAULT: '#18181B',
          secondary: '#57534E',
          muted: '#78716C'
        },
        line: '#E5E2DC',
        tealbrand: {
          DEFAULT: '#0F4C4A',
          dark: '#0B3A38',
          soft: '#E7F1F0',
          border: '#B8D4D1'
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Newsreader"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace']
      },
      boxShadow: {
        card: '0 1px 2px rgba(24, 24, 27, 0.04), 0 4px 14px rgba(24, 24, 27, 0.03)',
        soft: '0 1px 3px rgba(24, 24, 27, 0.05)'
      }
    }
  },
  plugins: []
};