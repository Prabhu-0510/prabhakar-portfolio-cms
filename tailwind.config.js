/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: '#07080C',
        surface: {
          DEFAULT: '#11131A',
          card: '#11131A',
          hover: '#161922',
          border: '#1E222D',
          muted: '#181B24',
        },
        text: {
          primary: '#E8EAF0',
          secondary: '#9CA3AF',
          muted: '#6B7280',
        },
        accent: {
          primary: {
            DEFAULT: '#7C3AED',
            hover: '#6D28D9',
            light: '#9333EA',
            glow: 'rgba(124, 58, 237, 0.25)',
          },
          secondary: {
            DEFAULT: '#22D3EE',
            hover: '#06B6D4',
            light: '#67E8F9',
            glow: 'rgba(34, 211, 238, 0.25)',
          },
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        heading: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        'glow-primary': '0 0 24px -4px rgba(124, 58, 237, 0.35)',
        'glow-purple': '0 0 28px -4px rgba(124, 58, 237, 0.35)',
        'glow-secondary': '0 0 24px -4px rgba(34, 211, 238, 0.35)',
        'glow-cyan': '0 0 28px -4px rgba(34, 211, 238, 0.3)',
        'card': '0 4px 20px -2px rgba(0, 0, 0, 0.5), inset 0 1px 0 0 rgba(255, 255, 255, 0.05)',
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
}
