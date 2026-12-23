import { expect, type Locator, type Page } from '@playwright/test';
import type { CustomerInfo } from '../test-data/checkout';
import { type OrderTotals, parsePrice } from '../utils/helpers';
import { HeaderComponent } from './HeaderComponent';

export class CheckoutPage {
  readonly page: Page;
  readonly header: HeaderComponent;

  // Step 1: Customer Information
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly cancelButton: Locator;
  readonly errorMessage: Locator;

  // Step 2: Overview
  readonly summaryItems: Locator;
  readonly subtotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;
  readonly finishButton: Locator;

  // Step 3: Complete
  readonly completeHeader: Locator;
  readonly completeText: Locator;
  readonly backHomeButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.header = new HeaderComponent(page);

    this.firstNameInput = page.getByTestId('firstName');
    this.lastNameInput = page.getByTestId('lastName');
    this.postalCodeInput = page.getByTestId('postalCode');
    this.continueButton = page.getByRole('button', { name: 'Continue' });
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });
    this.errorMessage = page.getByTestId('error');

    this.summaryItems = page.getByTestId('inventory-item');
    this.subtotalLabel = page.getByTestId('subtotal-label');
    this.taxLabel = page.getByTestId('tax-label');
    this.totalLabel = page.getByTestId('total-label');
    this.finishButton = page.getByRole('button', { name: 'Finish' });

    this.completeHeader = page.getByTestId('complete-header');
    this.completeText = page.getByTestId('complete-text');
    this.backHomeButton = page.getByRole('button', { name: 'Back Home' });
  }

  private async fillIfProvided(input: Locator, value: string): Promise<void> {
    if (!value) {
      return;
    }

    await input.fill(value);
  }

  async fillCustomerInfo(customer: CustomerInfo): Promise<void> {
    await this.page.waitForURL(/\/checkout-step-one\.html$/);
    await this.fillIfProvided(this.firstNameInput, customer.firstName);
    await this.fillIfProvided(this.lastNameInput, customer.lastName);
    await this.fillIfProvided(this.postalCodeInput, customer.postalCode);
  }

  async submitCustomerInfo(customer: CustomerInfo): Promise<void> {
    await this.fillCustomerInfo(customer);
    await this.continueButton.click();
  }

  async cancelCheckout(): Promise<void> {
    await this.cancelButton.click();
  }

  async getOrderTotals(): Promise<OrderTotals> {
    const [subtotalText, taxText, totalText] = await Promise.all([
      this.subtotalLabel.textContent(),
      this.taxLabel.textContent(),
      this.totalLabel.textContent(),
    ]);

    return {
      subtotal: parsePrice(subtotalText ?? ''),
      tax: parsePrice(taxText ?? ''),
      total: parsePrice(totalText ?? ''),
    };
  }

  async finishOrder(): Promise<void> {
    await this.finishButton.click();
  }

  async backToHome(): Promise<void> {
    const inventoryContainer = this.page.getByTestId('inventory-container');

    await expect(async () => {
      if (await this.backHomeButton.isVisible()) {
        await this.backHomeButton.click();
      }
      await expect(inventoryContainer).toBeVisible({ timeout: 2_000 });
    }).toPass({ timeout: 10_000 });
  }
}
