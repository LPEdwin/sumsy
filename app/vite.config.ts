import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'sumsy-reset-on-open',
      apply: 'serve',
      configResolved(config) {
        if (config.mode === 'reset') config.server.open = '/?reset=profile'
      },
    },
  ],
  server: {
    fs: {
      allow: ['.', '../story/intro_text.txt', '../story/post_puzzle001.txt', '../puzzles/puzzle001.jpg'],
    },
  },
})
