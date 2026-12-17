/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        blog: {
          navy: '#0f172a',
          'navy-dark': '#0b1220',
          heading: '#0f172a',
          body: '#40404a',
          meta: '#525260',
          link: '#4b5aef',
          border: '#dce2f1',
          surface: '#ffffff',
          background: '#ffffff',
          'on-navy': '#9bb2ff',
        },
      },
      fontFamily: {
        blog: ['Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
      spacing: {
        'blog-container': '1150px',
        'blog-sidebar': '300px',
      },
    },
  },
  plugins: [],
};
