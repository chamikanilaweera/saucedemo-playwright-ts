import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '.env'), quiet: true });

const BASE_URL = process.env.BASE_URL || 'https://www.saucedemo.com';
const IS_CI = Boolean(process.env.CI);
const IS_HEADED = process.argv.includes('--headed');
const FULL_HD_VIEWPORT = { width: 1920, height: 1080 };

// Maximize window for local headed runs; use Full HD in headless/CI for full-width artifacts.
const CHROMIUM_VIEWPORT_CONFIG =
  IS_HEADED && !IS_CI
    ? {
        viewport: null,
        deviceScaleFactor: undefined,
        launchOptions: { args: ['--start-maximized'] },
      }
    : { viewport: FULL_HD_VIEWPORT };

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: IS_CI,
  retries: IS_CI ? 2 : 1,
  workers: IS_CI ? 2 : undefined,
  timeout: 60_000,
  expect: {
    timeout: 7_000,
  },

  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
  ],

  use: {
    baseURL: BASE_URL,
    testIdAttribute: 'data-test',
    actionTimeout: 15_000,
    navigationTimeout: 20_000,
    screenshot: 'only-on-failure',
    video: {
      mode: 'retain-on-failure',
      size: { width: 1280, height: 720 },
    },
    trace: 'on-first-retry',
  },

  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        ...CHROMIUM_VIEWPORT_CONFIG,
      },
    },
    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
        viewport: FULL_HD_VIEWPORT,
      },
    },
    {
      name: 'webkit',
      use: {
        ...devices['Desktop Safari'],
        viewport: FULL_HD_VIEWPORT,
      },
    },
  ],
});
