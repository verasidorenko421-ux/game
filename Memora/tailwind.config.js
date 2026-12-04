/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#FF0000',
          light: '#FF3333',
          dark: '#CC0000',
        },
        background: '#FFFFFF',
        surface: '#FFFFFF',
        text: '#000000',
        textSecondary: '#666666',
        border: '#E0E0E0',
        card: '#FFFFFF',
        error: '#FF0000',
        success: '#00AA00',
      },
      fontFamily: {
        sans: ['System'],
      },
    },
  },
  plugins: [],
}