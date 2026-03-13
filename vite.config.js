import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/auth': 'http://localhost:8080',
      '/api':  'http://localhost:8080',
    },
  },
  test: {
    globals: true,          // hace que describe/it/expect estén disponibles sin importar
    environment: 'jsdom',   // simula el DOM del navegador en los tests
    setupFiles: './tests/setup.js', // carga el mock de canvas y jest-dom antes de cada test
  },
})
