import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        linen: '#F3EBDD', paper: '#FBF7EF', sand: '#E7DCC6', clay: '#B5543A', 'clay-dark': '#8F3F29',
        indigo: '#2F3E5C', turmeric: '#D79B2B', sage: '#6B7A4F', ink: '#2B2118', muted: '#7A6A58', rose: '#C98B7A',
      },
      fontFamily: { display: ['"Fraunces Variable"', 'Georgia', 'serif'], sans: ['"DM Sans Variable"', 'system-ui', 'sans-serif'] },
      boxShadow: { warm: '0 1px 2px rgba(80,50,20,.06), 0 8px 24px -12px rgba(80,50,20,.18)', lift: '0 2px 4px rgba(80,50,20,.08), 0 18px 36px -16px rgba(80,50,20,.28)' },
      borderRadius: { craft: '14px' }, opacity: { 8: '0.08', 12: '0.12' },
    },
  },
  plugins: [],
};
export default config;
