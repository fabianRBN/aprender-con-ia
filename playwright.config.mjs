import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: process.env.APP_URL || 'http://127.0.0.1:4173/aprender-con-ia/', browserName: 'chromium', trace: 'retain-on-failure', screenshot: 'only-on-failure', launchOptions: process.env.LOCAL_CHROME ? { executablePath: process.env.LOCAL_CHROME } : {} },
  webServer: process.env.APP_URL ? undefined : { command: 'npm run start', url: 'http://127.0.0.1:4173/aprender-con-ia/', reuseExistingServer: !process.env.CI, timeout: 30000 }
});
