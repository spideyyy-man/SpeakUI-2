import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60000,
  use: {
    baseURL: 'http://127.0.0.1:3011',
    trace: 'retain-on-failure',
    channel: 'chrome',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    },
  ],
  webServer: {
    command: 'npx tsx server/index.ts',
    url: 'http://127.0.0.1:3011/api/health',
    reuseExistingServer: false,
    timeout: 180000,
    env: {
      NODE_ENV: 'production',
      PORT: '3011',
      PGLITE_DATA_DIR: 'memory://',
      SESSION_SECRET: 'e2e-test-session-secret-speak-ui-2026-secure',
      ADMIN_INITIAL_PASSWORD: 'SpeakUI-Admin-2026!',
      EXPOSE_AUTH_PREVIEW_TOKENS: 'true',
      SECURE_COOKIES: 'false',
      DISABLE_RATE_LIMIT: 'true', // every test signs up from one address, faster than the limit on a quick machine
    },
  },
});
