/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        ivory: 'var(--color-ivory)',
        beige: 'var(--color-beige)',
        taupe: 'var(--color-taupe)',
        brown: 'var(--color-brown)',
        charcoal: 'var(--color-charcoal)',
        obsidian: 'var(--color-obsidian)',
        surface: 'var(--color-white)',
      },
      fontFamily: {
        serif: ['var(--font-serif)'],
        sans: ['var(--font-sans)'],
      },
    },
  },
  plugins: [],
}

