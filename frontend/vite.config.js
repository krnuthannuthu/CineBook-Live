import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // So the frontend can call "/api/..." and Vite forwards it to Spring
      // Boot on :8080 during development (avoids CORS entirely if you prefer
      // this over calling http://localhost:8080 directly - see src/services/api.js).
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
