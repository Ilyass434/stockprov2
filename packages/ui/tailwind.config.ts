import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: [],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-geist-sans)', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        mono: ['var(--font-geist-mono)', '"Fira Code"', '"JetBrains Mono"', 'monospace'],
      },
    },
  },
}

export default config
