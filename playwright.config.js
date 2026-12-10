import { defineConfig, devices } from '@playwright/test'

/**
 * Testes E2E: um navegador de verdade abre a versão final do kubo
 * (`npm run build` + `npm run preview`) e usa o app como uma pessoa.
 *
 * `KUBO_E2E_CHROME` permite apontar para um Chrome já instalado, quando o
 * Playwright não consegue baixar o dele. O navegador abre em português
 * (`locale`); os testes de idioma trocam isso onde precisam.
 */
const chromePath = process.env.KUBO_E2E_CHROME

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:4173/kubo/',
    locale: 'pt-BR',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      testIgnore: /celular\.spec\.js/,
      use: {
        ...devices['Desktop Chrome'],
        ...(chromePath ? { launchOptions: { executablePath: chromePath } } : {}),
      },
    },
    {
      name: 'celular',
      testMatch: /celular\.spec\.js/,
      use: {
        ...devices['iPhone 13'],
        browserName: 'chromium',
        ...(chromePath ? { launchOptions: { executablePath: chromePath } } : {}),
      },
    },
  ],
  webServer: {
    command: 'npm run build && npm run preview',
    url: 'http://localhost:4173/kubo/',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
