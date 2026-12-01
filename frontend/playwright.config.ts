import { existsSync } from 'node:fs'
import { defineConfig, devices } from '@playwright/test'

// Testes E2E (ponta a ponta): sobem a API real (NestJS + PostgreSQL) e o site
// compilado para produção, e usam o navegador como um estudante usaria.
//
// Localmente, as variáveis (DATABASE_URL, JWT_SECRET, ADMIN_*) vêm de backend/.env.
// No GitHub Actions, vêm do workflow (banco PostgreSQL de teste).
if (existsSync('../backend/.env')) process.loadEnvFile('../backend/.env')

const CI = Boolean(process.env.CI)

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  reporter: CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:4173',
    locale: 'pt-BR',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    // Mobile First: os mesmos testes num celular (Pixel 7).
    { name: 'celular', use: { ...devices['Pixel 7'] } },
  ],
  webServer: [
    {
      command: 'npm run build && npm run start:prod',
      cwd: '../backend',
      url: 'http://localhost:3000/api/health',
      reuseExistingServer: !CI,
      timeout: 180_000,
    },
    {
      // Site compilado (como na Vercel); /api é repassado para a porta 3000.
      command: 'npm run build && npm run preview -- --port 4173 --strictPort',
      url: 'http://localhost:4173',
      reuseExistingServer: !CI,
      timeout: 180_000,
    },
  ],
})
