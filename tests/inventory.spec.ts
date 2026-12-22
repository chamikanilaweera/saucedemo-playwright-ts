import { expect, test } from '../fixtures/test.fixture';
import { PRODUCTS, SORT_TEST_CASES, TOTAL_PRODUCT_COUNT } from '../test-data/products';

test.describe('Inventory', () => {
  test(
    'loads all catalog products with titles, prices, images, and action buttons',
    { tag: ['@smoke', '@regression'] },
    async ({ authenticatedInventoryPage }) => {
      await test.step('Verify expected number of product cards are displayed', async () => {
        await expect(authenticatedInventoryPage.inventoryItems).toHaveCount(TOTAL_PRODUCT_COUNT);
      });

      await test.step('Verify a featured product displays its price and Add to cart button', async () => {
        const backpackCard = authenticatedInventoryPage.getProductCard(PRODUCTS.backpack.name);
        const backpackPrice = backpackCard.getByTestId('inventory-item-price');
        const addToCartButton = backpackCard.getByRole('button', { name: 'Add to cart' });

        await expect(backpackCard).toBeVisible();
        await expect(backpackPrice).toHaveText(PRODUCTS.backpack.priceText);
        await expect(addToCartButton).toBeVisible();
        await expect(backpackCard.getByRole('img')).toBeVisible();
      });
    },
  );

  for (const sortCase of SORT_TEST_CASES) {
    test(
      `sorts products by ${sortCase.label}`,
      { tag: ['@regression'] },
      async ({ authenticatedInventoryPage }) => {
        await test.step(`Select sort option: ${sortCase.label}`, async () => {
          await authenticatedInventoryPage.sortBy(sortCase.value);
        });

        await test.step('Verify displayed product order matches expected sort order', async () => {
          if (sortCase.sortBy === 'name') {
            const displayedNames = await authenticatedInventoryPage.getAllProductNames();
            const expectedNames = [...displayedNames].sort((a, b) =>
              sortCase.direction === 'asc' ? a.localeCompare(b) : b.localeCompare(a),
            );

            expect(displayedNames).toEqual(expectedNames);
            return;
          }

          const displayedPrices = await authenticatedInventoryPage.getAllProductPrices();
          const expectedPrices = [...displayedPrices].sort((a, b) =>
            sortCase.direction === 'asc' ? a - b : b - a,
          );

          expect(displayedPrices).toEqual(expectedPrices);
        });
      },
    );
  }

  test(
    'opens product detail page with accurate title, description, and price',
    { tag: ['@regression'] },
    async ({ authenticatedInventoryPage, productDetailPage, page }) => {
      await test.step('Click on Sauce Labs Fleece Jacket from inventory', async () => {
        await authenticatedInventoryPage.openProductDetails(PRODUCTS.fleeceJacket.name);
      });

      await test.step('Verify product details match catalog entry', async () => {
        await expect(page).toHaveURL(/\/inventory-item\.html\?id=\d+$/);
        await expect(productDetailPage.itemName).toHaveText(PRODUCTS.fleeceJacket.name);
        await expect(productDetailPage.itemPrice).toHaveText(PRODUCTS.fleeceJacket.priceText);
        await expect(productDetailPage.itemDescription).not.toBeEmpty();
      });
    },
  );

  test(
    'adds and removes a product from the detail page and returns to inventory',
    { tag: ['@regression'] },
    async ({ authenticatedInventoryPage, productDetailPage, page }) => {
      await test.step('Navigate to Sauce Labs Onesie detail page', async () => {
        await authenticatedInventoryPage.openProductDetails(PRODUCTS.onesie.name);
      });

      await test.step('Add item to cart and verify badge updates to 1', async () => {
        await productDetailPage.addToCart();
        await expect(productDetailPage.header.cartBadge).toHaveText('1');
        await expect(productDetailPage.removeButton).toBeVisible();
      });

      await test.step('Remove item from cart and verify badge disappears', async () => {
        await productDetailPage.removeFromCart();
        await expect(productDetailPage.header.cartBadge).toBeHidden();
        await expect(productDetailPage.addToCartButton).toBeVisible();
      });

      await test.step('Navigate back to Products catalog', async () => {
        await productDetailPage.goBackToProducts();
        await expect(page).toHaveURL(/\/inventory\.html$/);
        await expect(authenticatedInventoryPage.header.pageTitle).toHaveText('Products');
      });
    },
  );
});
