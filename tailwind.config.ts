import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          // Primary - Kale Green (Dark Teal)
          primary: '#013036',
          'primary-dark': '#012328',
          'primary-light': '#024a54',
          
          // Secondary - Salad Green (Light)
          secondary: '#CCE3C3',
          'secondary-dark': '#b5d4a8',
          'secondary-light': '#e5f2e0',
          
          // Accent - Happy Yellow (Gold)
          accent: '#F9AF17',
          'accent-dark': '#e09d10',
          'accent-light': '#FFE162', // Sunburst
          
          // Neutrals
          dark: '#013036',
          light: '#F8F9FA',
          cream: '#FEFEF9',
        },
      },
      fontFamily: {
        sans: ['Avenir', 'var(--font-roboto)', 'Roboto', 'system-ui', 'sans-serif'],
        avenir: ['Avenir', 'var(--font-roboto)', 'Roboto', 'sans-serif'],
        roboto: ['var(--font-roboto)', 'Roboto', 'sans-serif'],
        heading: ['Avenir', 'var(--font-roboto)', 'Roboto', 'sans-serif'],
        body: ['Avenir', 'var(--font-roboto)', 'Roboto', 'sans-serif'],
      },
      animation: {
        'float': 'float 3s ease-in-out infinite',
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'bounce-slow': 'bounce 2s infinite',
        'spin-slow': 'spin 30s linear infinite',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          '0%': { opacity: '0', transform: 'translateY(-10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-brand': 'linear-gradient(135deg, #013036 0%, #024a54 100%)',
        'gradient-accent': 'linear-gradient(135deg, #F9AF17 0%, #FFE162 100%)',
        'gradient-secondary': 'linear-gradient(135deg, #CCE3C3 0%, #e5f2e0 100%)',
      },
      boxShadow: {
        'brand': '0 4px 14px 0 rgba(1, 48, 54, 0.15)',
        'accent': '0 4px 14px 0 rgba(249, 175, 23, 0.3)',
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
};

export default config;
