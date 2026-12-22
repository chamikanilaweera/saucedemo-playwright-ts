import { test as base, expect } from '@playwright/test';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';
import { ProductDetailPage } from '../pages/ProductDetailPage';
import { USERS } from '../test-data/users';
import { buildScreenshotAttachmentName } from '../utils/helpers';

type AppFixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  productDetailPage: ProductDetailPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  authenticatedInventoryPage: InventoryPage;
  attachFailureScreenshot: void;
};

export const test = base.extend<AppFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },

  productDetailPage: async ({ page }, use) => {
    await use(new ProductDetailPage(page));
  },

  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },

  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },

  authenticatedInventoryPage: async ({ loginPage, inventoryPage }, use) => {
    await loginPage.goto();
    await loginPage.login(USERS.standard.username, USERS.standard.password);
    await expect(inventoryPage.header.pageTitle).toHaveText('Products');
    await use(inventoryPage);
  },

  attachFailureScreenshot: [
    async ({ page }, use, testInfo) => {
      await use();

      const hasFailed = testInfo.status !== testInfo.expectedStatus;
      if (hasFailed && !page.isClosed()) {
        const screenshot = await page.screenshot({ fullPage: true });
        await testInfo.attach(buildScreenshotAttachmentName(testInfo.title), {
          body: screenshot,
          contentType: 'image/png',
        });
      }
    },
    { auto: true },
  ],
});

export { expect };
