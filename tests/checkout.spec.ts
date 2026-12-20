import { expect, test } from '../fixtures/test.fixture';
import {
  CHECKOUT_VALIDATION_CASES,
  ORDER_CONFIRMATION,
  TAX_RATE,
  VALID_CUSTOMER,
} from '../test-data/checkout';
import { PRODUCTS } from '../test-data/products';
import { roundCurrency } from '../utils/helpers';

test.describe('Checkout', () => {
  test(
    'completes a happy path checkout and displays order confirmation',
    { tag: ['@smoke', '@regression'] },
    async ({ authenticatedInventoryPage, cartPage, checkoutPage, page }) => {
      await test.step('Add item and proceed to checkout', async () => {
        await authenticatedInventoryPage.addProductToCart(PRODUCTS.backpack.name);
        await authenticatedInventoryPage.header.openCart();
        await cartPage.proceedToCheckout();
        await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
      });

      await test.step('Fill valid customer information and continue to overview', async () => {
        await checkoutPage.submitCustomerInfo(VALID_CUSTOMER);
        await expect(page).toHaveURL(/\/checkout-step-two\.html$/);
        await expect(checkoutPage.header.pageTitle).toHaveText('Checkout: Overview');
      });

      await test.step('Finish order and verify confirmation screen', async () => {
        await checkoutPage.finishOrder();
        await expect(page).toHaveURL(/\/checkout-complete\.html$/);
        await expect(checkoutPage.header.pageTitle).toHaveText('Checkout: Complete!');
        await expect(checkoutPage.completeHeader).toHaveText(ORDER_CONFIRMATION.header);
        await expect(checkoutPage.completeText).toHaveText(ORDER_CONFIRMATION.message);
        await expect(checkoutPage.header.cartBadge).toBeHidden();
      });
    },
  );

  for (const validationCase of CHECKOUT_VALIDATION_CASES) {
    test(
      `displays validation error for ${validationCase.caseName}`,
      { tag: ['@regression'] },
      async ({ authenticatedInventoryPage, cartPage, checkoutPage, page }) => {
        await test.step('Navigate to Checkout: Your Information step', async () => {
          await authenticatedInventoryPage.addProductToCart(PRODUCTS.bikeLight.name);
          await authenticatedInventoryPage.header.openCart();
          await cartPage.proceedToCheckout();
        });

        await test.step(`Submit checkout form with ${validationCase.caseName}`, async () => {
          await checkoutPage.submitCustomerInfo(validationCase.customer);
        });

        await test.step('Verify validation error prevents advancing to overview', async () => {
          await expect(checkoutPage.errorMessage).toBeVisible();
          await expect(checkoutPage.errorMessage).toHaveText(validationCase.expectedError);
          await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
        });
      },
    );
  }

  test(
    'calculates item subtotal, tax, and order total accurately for multiple items',
    { tag: ['@regression'] },
    async ({ authenticatedInventoryPage, cartPage, checkoutPage }) => {
      const itemsToBuy = [PRODUCTS.backpack, PRODUCTS.bikeLight, PRODUCTS.onesie];

      await test.step('Add multiple items and advance to Checkout: Overview', async () => {
        for (const item of itemsToBuy) {
          await authenticatedInventoryPage.addProductToCart(item.name);
        }
        await authenticatedInventoryPage.header.openCart();
        await cartPage.proceedToCheckout();
        await checkoutPage.submitCustomerInfo(VALID_CUSTOMER);
      });

      await test.step('Verify item subtotal, 8% tax, and final total match calculations', async () => {
        await expect(checkoutPage.summaryItems).toHaveCount(itemsToBuy.length);

        const expectedSubtotal = roundCurrency(
          itemsToBuy.reduce((sum, item) => sum + item.price, 0),
        );
        const expectedTax = roundCurrency(expectedSubtotal * TAX_RATE);
        const expectedTotal = roundCurrency(expectedSubtotal + expectedTax);

        const { subtotal, tax, total } = await checkoutPage.getOrderTotals();
        expect(subtotal).toBe(expectedSubtotal);
        expect(tax).toBe(expectedTax);
        expect(total).toBe(expectedTotal);
      });
    },
  );

  test(
    'returns to cart without losing items when cancelling checkout step one',
    { tag: ['@regression'] },
    async ({ authenticatedInventoryPage, cartPage, checkoutPage, page }) => {
      await test.step('Add item and enter checkout step one', async () => {
        await authenticatedInventoryPage.addProductToCart(PRODUCTS.boltTShirt.name);
        await authenticatedInventoryPage.header.openCart();
        await cartPage.proceedToCheckout();
      });

      await test.step('Cancel checkout and confirm cart still contains the item', async () => {
        await checkoutPage.cancelCheckout();
        await expect(page).toHaveURL(/\/cart\.html$/);
        await expect(cartPage.cartItems).toHaveCount(1);
        await expect(cartPage.getCartItem(PRODUCTS.boltTShirt.name)).toBeVisible();
      });
    },
  );
});
