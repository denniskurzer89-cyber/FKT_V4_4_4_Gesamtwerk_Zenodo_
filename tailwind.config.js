/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        fkt: {
          bg: '#050810',
          panel: '#0a0f1e',
          border: '#1a2540',
          accent: '#00d4ff',
          gold: '#f0c040',
          green: '#00ff9d',
          warn: '#ff6b35',
          muted: '#3a4a6a',
          text: '#c8d8f0',
          dim: '#5a6a8a'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace']
      }
    },
  },
  plugins: [],
}
