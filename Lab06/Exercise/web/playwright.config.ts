import { defineConfig } from '@playwright/test';

const baseURL = 'http://localhost:5177';
export default defineConfig({
  testDir: './e2e',
  use: {
    baseURL, trace: 'retain-on-failure',
    channel: process.env.LAB06_BROWSER_CHANNEL,
  },
  webServer: {
    command: 'npm run dev -- --host localhost --port 5177 --strictPort',
    url: baseURL, reuseExistingServer: !process.env.CI,
    env: { VITE_FIREBASE_API_KEY: '', VITE_PUSHER_KEY: '' },
  },
});
