import { defineConfig } from '@playwright/test';

const origin = 'http://127.0.0.1:4337';
const baseURL = origin + '/it-security-foundations/';
export default defineConfig({
  testDir: './tests',
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.CHROME_PATH || undefined },
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4337',
    url: baseURL,
  },
});
