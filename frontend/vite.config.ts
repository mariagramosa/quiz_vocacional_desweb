/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Em desenvolvimento, /api é repassado para a API NestJS local.
    // Em produção, quem faz esse repasse é a Vercel (ver vercel.json).
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
  // `npm run preview` (site compilado, usado nos testes E2E) faz o mesmo repasse.
  preview: {
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
