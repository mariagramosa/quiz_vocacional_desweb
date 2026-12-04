/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'

// Cabeçalhos de segurança da produção (vercel.json), aplicados também ao `vite preview`:
// assim os testes E2E rodam com a mesma Content-Security-Policy do site publicado.
type RegraVercel = { source: string; headers: { key: string; value: string }[] }
const vercel = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8')) as {
  headers: RegraVercel[]
}
const cabecalhosDoSite = Object.fromEntries(
  vercel.headers.flatMap((regra) => regra.headers.map(({ key, value }) => [key, value])),
)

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
    headers: cabecalhosDoSite,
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
