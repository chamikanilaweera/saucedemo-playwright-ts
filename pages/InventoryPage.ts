import type { Locator, Page } from '@playwright/test';
import type { SortOptionValue } from '../test-data/products';
import { parsePrice } from '../utils/helpers';
import { HeaderComponent } from './HeaderComponent';

export class InventoryPage {
  readonly page: Page;
  readonly header: HeaderComponent;
  readonly inventoryContainer: Locator;
  readonly inventoryItems: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly sortDropdown: Locator;

  constructor(page: Page) {
    this.page = page;
    this.header = new HeaderComponent(page);
    this.inventoryContainer = page.getByTestId('inventory-container');
    this.inventoryItems = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.sortDropdown = page.getByTestId('product-sort-container');
  }

  async goto(): Promise<void> {
    await this.page.goto('/inventory.html', { waitUntil: 'domcontentloaded' });
  }

  getProductCard(productName: string): Locator {
    return this.inventoryItems.filter({
      has: this.itemNames.filter({ hasText: productName }),
    });
  }

  async addProductToCart(productName: string): Promise<void> {
    const addButton = this.getProductCard(productName).getByRole('button', {
      name: 'Add to cart',
    });
    await addButton.click();
  }

  async removeProductFromCart(productName: string): Promise<void> {
    const removeButton = this.getProductCard(productName).getByRole('button', {
      name: 'Remove',
    });
    await removeButton.click();
  }

  async openProductDetails(productName: string): Promise<void> {
    const titleButton = this.getProductCard(productName)
      .getByRole('button', { name: `View details for ${productName}` })
      .filter({ has: this.itemNames });

    await titleButton.click();
    await this.page.getByTestId('back-to-products').waitFor({ state: 'visible' });
  }

  async sortBy(option: SortOptionValue): Promise<void> {
    await this.sortDropdown.selectOption(option);
  }

  async getAllProductNames(): Promise<string[]> {
    return this.itemNames.allTextContents();
  }

  async getAllProductPrices(): Promise<number[]> {
    const priceTexts = await this.itemPrices.allTextContents();
    return priceTexts.map(parsePrice);
  }
}
