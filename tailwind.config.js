/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
        serif: ['"Source Serif 4"', 'Georgia', 'serif'],
      },
      colors: {
        felt: {
          950: '#041b15',
          900: '#072a21',
          800: '#0c3b2e',
          700: '#12503f',
          600: '#196953',
        },
      },
      boxShadow: {
        table: 'inset 0 0 80px rgba(0, 0, 0, 0.55), 0 24px 60px rgba(0, 0, 0, 0.45)',
        card: '0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 4px 10px -2px rgba(0, 0, 0, 0.3)',
        slide: '0 28px 80px rgba(0, 0, 0, 0.55)',
      },
    },
  },
  plugins: [],
};
