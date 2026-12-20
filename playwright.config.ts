import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env (falls back to process.env in CI)
dotenv.config({ path: path.resolve(__dirname, '.env'), quiet: true });

const BASE_URL = process.env.BASE_URL || 'https://www.saucedemo.com';
const IS_HEADED = process.argv.includes('--headed');
const FULL_HD_VIEWPORT = { width: 1920, height: 1080 };

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 2 : undefined,
  timeout: 30_000,
  expect: {
    timeout: 7_000,
  },

  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
  ],

  use: {
    baseURL: BASE_URL,
    // SauceDemo uses `data-test` attributes across the app; mapping testIdAttribute
    // allows clean, resilient page.getByTestId(...) locators without brittle CSS/XPath.
    testIdAttribute: 'data-test',
    actionTimeout: 10_000,
    navigationTimeout: 15_000,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'on-first-retry',
  },

  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        // Maximize the browser window when running headed locally;
        // use Full HD viewport in headless/CI runs so screenshots & videos stay full-width.
        ...(IS_HEADED && !process.env.CI
          ? {
              viewport: null,
              deviceScaleFactor: undefined,
              launchOptions: { args: ['--start-maximized'] },
            }
          : { viewport: FULL_HD_VIEWPORT }),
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
