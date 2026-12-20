import { expect, test } from '../fixtures/test.fixture';
import { ORDER_CONFIRMATION, TAX_RATE, VALID_CUSTOMER } from '../test-data/checkout';
import { PRODUCTS } from '../test-data/products';
import { USERS } from '../test-data/users';
import { roundCurrency } from '../utils/helpers';

test.describe('End-to-End Purchase Journey', () => {
  test(
    'completes full shopper flow from login to order confirmation and logout',
    { tag: ['@smoke', '@regression', '@e2e'] },
    async ({ loginPage, inventoryPage, productDetailPage, cartPage, checkoutPage, page }) => {
      await test.step('Log in as standard_user', async () => {
        await loginPage.goto();
        await loginPage.login(USERS.standard.username, USERS.standard.password);
        await expect(inventoryPage.header.pageTitle).toHaveText('Products');
      });

      await test.step('Sort catalog by price (low to high) and add cheapest item', async () => {
        await inventoryPage.sortBy('lohi');
        const prices = await inventoryPage.getAllProductPrices();
        expect(prices[0]).toBe(PRODUCTS.onesie.price);

        await inventoryPage.addProductToCart(PRODUCTS.onesie.name);
        await expect(inventoryPage.header.cartBadge).toHaveText('1');
      });

      await test.step('Inspect second product details and add it to the cart', async () => {
        await inventoryPage.openProductDetails(PRODUCTS.backpack.name);
        await expect(productDetailPage.itemName).toHaveText(PRODUCTS.backpack.name);
        await productDetailPage.addToCart();
        await expect(productDetailPage.header.cartBadge).toHaveText('2');
      });

      await test.step('Review cart contents and proceed to checkout', async () => {
        await productDetailPage.header.openCart();
        await expect(cartPage.cartItems).toHaveCount(2);
        expect(await cartPage.getCartItemNames()).toEqual([
          PRODUCTS.onesie.name,
          PRODUCTS.backpack.name,
        ]);
        await cartPage.proceedToCheckout();
      });

      await test.step('Enter shipping information and verify order totals', async () => {
        await checkoutPage.submitCustomerInfo(VALID_CUSTOMER);

        const expectedSubtotal = roundCurrency(PRODUCTS.onesie.price + PRODUCTS.backpack.price);
        const expectedTax = roundCurrency(expectedSubtotal * TAX_RATE);
        const expectedTotal = roundCurrency(expectedSubtotal + expectedTax);

        const { subtotal, tax, total } = await checkoutPage.getOrderTotals();
        expect(subtotal).toBe(expectedSubtotal);
        expect(tax).toBe(expectedTax);
        expect(total).toBe(expectedTotal);
      });

      await test.step('Complete order and verify confirmation', async () => {
        await checkoutPage.finishOrder();
        await expect(checkoutPage.completeHeader).toHaveText(ORDER_CONFIRMATION.header);
        await expect(checkoutPage.completeText).toHaveText(ORDER_CONFIRMATION.message);
      });

      await test.step('Return to inventory with empty cart and log out', async () => {
        await checkoutPage.backToHome();
        await expect(page).toHaveURL(/\/inventory\.html$/);
        await expect(inventoryPage.header.cartBadge).toBeHidden();

        await inventoryPage.header.logout();
        await expect(page).toHaveURL(/\/$/);
        await expect(loginPage.loginButton).toBeVisible();
      });
    },
  );
});
