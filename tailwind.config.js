/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        mitaoe: {
          navy: '#14264B',
          blue: '#075A96',
          sky: '#0E6FB5',
          tint: '#EFF6FC',
          surface: '#F4F6F9',
          border: '#E2E7EE',
          text: '#202B3C',
          muted: '#667085',
          success: '#16865B',
          warning: '#D99A22',
          danger: '#D64545',
        },
      },
      fontFamily: {
        sans: ['Inter', '"Source Sans 3"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px 0 rgba(20, 38, 75, 0.05)',
        panel: '0 4px 12px -2px rgba(20, 38, 75, 0.08)',
      },
    },
  },
  plugins: [],
};
