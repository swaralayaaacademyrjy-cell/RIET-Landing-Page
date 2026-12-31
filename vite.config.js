import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/moodle-api': {
        target: 'http://moodle.test',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/moodle-api/, ''),
      },
    },
  },
})
