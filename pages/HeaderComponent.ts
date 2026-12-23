import { expect, type Locator, type Page } from '@playwright/test';

/**
 * Shared header and slide-out navigation drawer present on all authenticated pages.
 */
export class HeaderComponent {
  readonly page: Page;
  readonly pageTitle: Locator;
  readonly cartLink: Locator;
  readonly cartBadge: Locator;
  readonly menuButton: Locator;
  readonly logoutLink: Locator;
  readonly allItemsLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.pageTitle = page.getByTestId('title');
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.menuButton = page.getByRole('button', { name: 'Open Menu' });
    this.logoutLink = page.getByTestId('logout-sidebar-link');
    this.allItemsLink = page.getByTestId('inventory-sidebar-link');
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
    await this.page.getByTestId('cart-list').waitFor({ state: 'visible' });
  }

  async logout(): Promise<void> {
    await expect(async () => {
      const box = await this.logoutLink.boundingBox();
      const isMenuOpen = box !== null && box.x >= 0;

      if (!isMenuOpen) {
        await this.menuButton.click();
      }

      await expect(this.logoutLink).toBeInViewport({ timeout: 2_000 });
    }).toPass({ timeout: 10_000 });

    await this.logoutLink.click();
  }
}
