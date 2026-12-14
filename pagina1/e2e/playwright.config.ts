import { defineConfig } from '@playwright/test';

// Puerto propio para no chocar con "ionic serve" (8100) ni "ng serve" (4200)
const url = 'http://localhost:4300';

export default defineConfig({
  testDir: './src',
  testMatch: '**/*.e2e-spec.ts',
  outputDir: './resultados',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  workers: 3,
  reporter: [['list'], ['html', { outputFolder: './reporte', open: 'never' }]],
  use: {
    baseURL: url,
    actionTimeout: 10_000,
    channel: 'msedge', // usa el Edge instalado en Windows
    // Pantalla parecida a la de un Samsung A52
    viewport: { width: 412, height: 915 },
    isMobile: true,
    hasTouch: true,
    locale: 'es-CL',
    screenshot: 'on',
    trace: 'retain-on-failure',
  },
  // Compila y sirve la app automáticamente antes de las pruebas
  webServer: {
    command: 'npm run start -- --port 4300',
    cwd: '..',
    url,
    timeout: 180_000,
    stderr: 'ignore', // oculta los avisos del servidor; quítalo si la app no llega a compilar
  },
});
