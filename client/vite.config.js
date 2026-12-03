import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    // In development, calls to /api go to the backend on port 5001.
    proxy: {
      '/api': 'http://localhost:5001',
    },
  },
})
