import { Locator, Page } from '@playwright/test';
import { HeaderComponent } from './HeaderComponent';

export class CartPage {
  readonly page: Page;
  readonly header: HeaderComponent;
  readonly cartItems: Locator;
  readonly itemNames: Locator;
  readonly continueShoppingButton: Locator;
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.header = new HeaderComponent(page);
    this.cartItems = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.continueShoppingButton = page.getByRole('button', { name: 'Continue Shopping' });
    this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
  }

  getCartItem(productName: string): Locator {
    return this.cartItems.filter({
      has: this.page.getByTestId('inventory-item-name').filter({ hasText: productName }),
    });
  }

  async removeItem(productName: string): Promise<void> {
    await this.getCartItem(productName).getByRole('button', { name: 'Remove' }).click();
  }

  async getCartItemNames(): Promise<string[]> {
    return this.itemNames.allTextContents();
  }

  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
    await this.page.getByTestId('inventory-container').waitFor({ state: 'visible' });
  }

  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.click();
    await this.page.getByTestId('firstName').waitFor({ state: 'visible' });
  }
}
