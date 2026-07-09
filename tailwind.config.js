/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Ogden Jets palette — dark theme matching ogdenjets.com
        jets: {
          navy: '#0A1626', // page background
          surface: '#132234', // card / panel background
          border: '#26384d', // hairline borders on dark surfaces
          teal: '#30C3CA', // primary accent, sampled from ogdenjets.com hero
          text: '#E5E7EB', // primary light text on dark surfaces
        },
        // Interaction channel flags (used by InteractionTimeline), brightened for
        // legibility against dark surfaces.
        channel: {
          sms: '#3B82F6', // blue
          email: '#8B5CF6', // violet
          call: '#10B981', // emerald
        },
      },
    },
  },
  plugins: [],
}
