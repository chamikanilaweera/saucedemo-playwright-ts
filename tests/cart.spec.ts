import { expect, test } from '../fixtures/test.fixture';
import { PRODUCTS } from '../test-data/products';

test.describe('Shopping Cart', () => {
  test(
    'adds a single product to the cart and reflects it in the cart page',
    { tag: ['@smoke', '@regression'] },
    async ({ authenticatedInventoryPage, cartPage }) => {
      await test.step('Add Sauce Labs Backpack from inventory', async () => {
        await authenticatedInventoryPage.addProductToCart(PRODUCTS.backpack.name);
        await expect(authenticatedInventoryPage.header.cartBadge).toHaveText('1');
      });

      await test.step('Open cart and verify the added item appears', async () => {
        await authenticatedInventoryPage.header.openCart();
        await expect(cartPage.header.pageTitle).toHaveText('Your Cart');
        await expect(cartPage.cartItems).toHaveCount(1);
        await expect(cartPage.getCartItem(PRODUCTS.backpack.name)).toBeVisible();
      });
    },
  );

  test(
    'tracks cart badge count accurately when adding multiple items',
    { tag: ['@regression'] },
    async ({ authenticatedInventoryPage, cartPage }) => {
      const selectedProducts = [
        PRODUCTS.backpack.name,
        PRODUCTS.bikeLight.name,
        PRODUCTS.boltTShirt.name,
      ];

      await test.step('Add three distinct products to the cart', async () => {
        for (const [index, productName] of selectedProducts.entries()) {
          await authenticatedInventoryPage.addProductToCart(productName);
          await expect(authenticatedInventoryPage.header.cartBadge).toHaveText(String(index + 1));
        }
      });

      await test.step('Verify all three items are listed in the cart', async () => {
        await authenticatedInventoryPage.header.openCart();
        await expect(cartPage.cartItems).toHaveCount(selectedProducts.length);
        const cartNames = await cartPage.getCartItemNames();
        expect(cartNames).toEqual(selectedProducts);
      });
    },
  );

  test(
    'removes an item directly from the inventory page and updates the badge',
    { tag: ['@regression'] },
    async ({ authenticatedInventoryPage }) => {
      await test.step('Add two items to the cart', async () => {
        await authenticatedInventoryPage.addProductToCart(PRODUCTS.backpack.name);
        await authenticatedInventoryPage.addProductToCart(PRODUCTS.bikeLight.name);
        await expect(authenticatedInventoryPage.header.cartBadge).toHaveText('2');
      });

      await test.step('Remove one item from the inventory grid', async () => {
        await authenticatedInventoryPage.removeProductFromCart(PRODUCTS.backpack.name);
      });

      await test.step('Verify badge decrements and Add to cart button reappears', async () => {
        await expect(authenticatedInventoryPage.header.cartBadge).toHaveText('1');
        const backpackCard = authenticatedInventoryPage.getProductCard(PRODUCTS.backpack.name);
        await expect(backpackCard.getByRole('button', { name: 'Add to cart' })).toBeVisible();
      });
    },
  );

  test(
    'removes an item from the cart page and hides badge when cart becomes empty',
    { tag: ['@regression'] },
    async ({ authenticatedInventoryPage, cartPage }) => {
      await test.step('Add an item and open the cart page', async () => {
        await authenticatedInventoryPage.addProductToCart(PRODUCTS.bikeLight.name);
        await authenticatedInventoryPage.header.openCart();
        await expect(cartPage.cartItems).toHaveCount(1);
      });

      await test.step('Remove the item from the cart', async () => {
        await cartPage.removeItem(PRODUCTS.bikeLight.name);
      });

      await test.step('Verify cart list is empty and badge is hidden', async () => {
        await expect(cartPage.cartItems).toHaveCount(0);
        await expect(cartPage.header.cartBadge).toBeHidden();
      });
    },
  );

  test(
    'persists cart items across product detail and continue shopping navigation',
    { tag: ['@regression'] },
    async ({ authenticatedInventoryPage, productDetailPage, cartPage }) => {
      await test.step('Add item from inventory page', async () => {
        await authenticatedInventoryPage.addProductToCart(PRODUCTS.backpack.name);
      });

      await test.step('Navigate to another product detail page and add a second item', async () => {
        await authenticatedInventoryPage.openProductDetails(PRODUCTS.onesie.name);
        await expect(productDetailPage.header.cartBadge).toHaveText('1');
        await productDetailPage.addToCart();
        await expect(productDetailPage.header.cartBadge).toHaveText('2');
      });

      await test.step('Open cart, click Continue Shopping, and verify cart state persists', async () => {
        await productDetailPage.header.openCart();
        await expect(cartPage.cartItems).toHaveCount(2);

        await cartPage.continueShopping();
        await expect(authenticatedInventoryPage.header.pageTitle).toHaveText('Products');
        await expect(authenticatedInventoryPage.header.cartBadge).toHaveText('2');

        await authenticatedInventoryPage.header.openCart();
        expect(await cartPage.getCartItemNames()).toEqual([
          PRODUCTS.backpack.name,
          PRODUCTS.onesie.name,
        ]);
      });
    },
  );
});
