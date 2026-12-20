import { Locator, Page } from '@playwright/test';
import { CustomerInfo } from '../test-data/checkout';
import { parsePrice } from '../utils/helpers';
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

  async fillCustomerInfo(customer: CustomerInfo): Promise<void> {
    await this.page.waitForURL(/\/checkout-step-one\.html$/);
    if (customer.firstName !== '') {
      await this.firstNameInput.click();
      await this.firstNameInput.fill(customer.firstName);
    }
    if (customer.lastName !== '') {
      await this.lastNameInput.click();
      await this.lastNameInput.fill(customer.lastName);
    }
    if (customer.postalCode !== '') {
      await this.postalCodeInput.click();
      await this.postalCodeInput.fill(customer.postalCode);
    }
  }

  async submitCustomerInfo(customer: CustomerInfo): Promise<void> {
    await this.fillCustomerInfo(customer);
    await this.continueButton.click();
  }

  async cancelCheckout(): Promise<void> {
    await this.cancelButton.click();
  }

  async getOrderTotals(): Promise<{ subtotal: number; tax: number; total: number }> {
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
    await this.backHomeButton.click();
  }
}
