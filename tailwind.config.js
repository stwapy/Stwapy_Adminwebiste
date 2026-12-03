/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        stwapy: {
          purple: '#5423A5',
          purpleDark: '#35105F',
          purpleDeep: '#24113F',
          purpleLight: '#F1EAFE',
          purpleHover: '#451B88',
          orange: '#FF7900',
          orangeDark: '#D96500',
          orangeLight: '#FFF0E2',
          charcoal: '#222222',
          lightGray: '#F5F5F7',
          borderGray: '#E5E7EB',
        },
        control: {
          50: '#F1EAFE',
          100: '#E4D5FD',
          200: '#C9ABFA',
          300: '#A778F6',
          400: '#8746EE',
          500: '#6B2CE0',
          600: '#5423A5', // Stwapy Purple
          700: '#451B88',
          800: '#35105F', // Stwapy Purple Dark
          900: '#24113F', // Stwapy Deep Purple
          950: '#160829',
        },
        state: {
          50: '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34d399',
          500: '#10b981',
          600: '#15803D', // Stwapy Success
          700: '#047857',
          800: '#065f46',
          900: '#064e3b',
          950: '#022c22',
        },
        accent: {
          50: '#FFF7ED',
          100: '#FFF0E2',
          500: '#FF7900', // Stwapy Orange
          600: '#D96500',
        },
        dark: {
          base: '#030712',
          surface: '#0B0F19',
          elevated: '#111827',
          card: '#161F30',
          border: '#1F293D',
          hover: '#26334D',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
    },
  },
  plugins: [],
};
