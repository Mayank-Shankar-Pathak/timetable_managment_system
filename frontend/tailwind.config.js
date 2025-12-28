/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'poppins': ['Poppins', 'sans-serif'],
        'inter': ['Inter', 'sans-serif'],
      },
      colors: {
        jklu: {
          white: '#FFFFFF',
          blue: '#1E40AF', // JKLU lotus blue
          'blue-light': '#3B82F6',
          'blue-dark': '#1E3A8A',
          orange: '#F97316', // JKLU flame orange
          'orange-light': '#FB923C',
          'orange-dark': '#EA580C',
          gray: '#1F2937',
          'gray-light': '#6B7280',
          'gray-dark': '#111827',
        }
      },
    },
  },
  plugins: [],
}

