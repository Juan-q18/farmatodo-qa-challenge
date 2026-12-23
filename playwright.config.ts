/// <reference types="node" />
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // El sitio es real y tiene publicidad: a veces tarda en responder.
  // Un reintento evita falsos fallos, y el reporte marca esos tests como "flaky".
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 1 : undefined,
  // list: progreso en consola; html: reporte resumen (ejecutados, pasados, fallados y error)
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
  ],
  use: {
    baseURL: 'https://wordcounter.net',
    trace: 'on-first-retry',
    // La captura de página completa queda adjunta en el reporte para entender cada falla
    screenshot: { mode: 'only-on-failure', fullPage: true },
  },
  // Cobertura cross-browser; en desarrollo se puede correr solo uno con --project=chromium
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});