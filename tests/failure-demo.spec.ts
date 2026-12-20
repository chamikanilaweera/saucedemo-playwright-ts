import { expect, test } from '../fixtures/test.fixture';

test.describe('Failure Reporting Demo', () => {
  /**
   * Intentionally failing test used to demonstrate automatic full-page screenshot
   * attachment, video retention, and trace capture in the Playwright HTML report.
   *
   * Excluded from default runs and CI via `--grep-invert @demo-failure`.
   * Run explicitly with: `npm run test:failure-demo`
   */
  test(
    'intentional failure to showcase screenshot-on-failure in HTML report',
    { tag: ['@demo-failure'] },
    async ({ authenticatedInventoryPage }) => {
      await test.step('Verify inventory page loads cleanly', async () => {
        await expect(authenticatedInventoryPage.inventoryContainer).toBeVisible();
      });

      await test.step('Assert an intentionally mismatched heading to trigger failure artifact capture', async () => {
        await expect(authenticatedInventoryPage.header.pageTitle).toHaveText(
          'Expected Mismatched Title (Demo Failure)',
        );
      });
    },
  );
});
