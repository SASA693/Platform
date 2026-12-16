import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Change the proxy target if your backend runs on a different port
const BACKEND_TARGET = process.env.BACKEND_TARGET || 'http://localhost:3000'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: BACKEND_TARGET,
        changeOrigin: true,
        secure: false
      }
    }
  }
})
