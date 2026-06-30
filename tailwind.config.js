/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Ogden Jets palette
        jets: {
          green: '#0b6e4f',
          dark: '#0a1f1a',
          gold: '#d4a017',
        },
        // Interaction channel flags (used by InteractionTimeline)
        channel: {
          sms: '#2563eb', // blue
          email: '#7c3aed', // violet
          call: '#059669', // emerald
        },
      },
    },
  },
  plugins: [],
}
