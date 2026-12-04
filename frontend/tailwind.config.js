/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        app: '#F3F3F1',
        surface: '#FFFFFF',
        subtle: '#F7F7F5',
        dark: '#171717',
        borderDefault: '#EAEAE7',
        brand: {
          DEFAULT: '#174C40',
          hover: '#133e34',
          subtle: '#E8EFEA',
        },
        status: {
          successBg: '#DDEBE1',
          successText: '#166534',
          warningBg: '#F3E9D5',
          warningText: '#92400E',
          dangerBg: '#F1DEDE',
          dangerText: '#991B1B',
          infoBg: '#E3E8EF',
          infoText: '#1E40AF',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['Manrope', 'Inter', 'sans-serif'],
      },
      borderRadius: {
        'card': '20px',
        'shell': '28px',
        'btn': '12px',
      },
      boxShadow: {
        'soft': '0 2px 10px rgba(0, 0, 0, 0.03), 0 1px 3px rgba(0, 0, 0, 0.02)',
        'elevated': '0 10px 30px -5px rgba(0, 0, 0, 0.06), 0 4px 6px -2px rgba(0, 0, 0, 0.03)',
      }
    },
  },
  plugins: [],
}
