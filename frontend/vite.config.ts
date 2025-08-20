import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: '0.0.0.0',
    allowedHosts: true,
    strictPort: false,
    headers: {
      'X-Frame-Options': 'ALLOWALL',
    },
  },
  preview: {
    port: 3000,
    host: '0.0.0.0',
  },
})
