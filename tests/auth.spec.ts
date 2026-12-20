import { expect, test } from '../fixtures/test.fixture';
import { AUTH_ERRORS, USERS } from '../test-data/users';

test.describe('Authentication', () => {
  test(
    'allows a valid standard user to log in and view inventory',
    { tag: ['@smoke', '@regression'] },
    async ({ loginPage, inventoryPage, page }) => {
      await test.step('Navigate to login page', async () => {
        await loginPage.goto();
      });

      await test.step('Submit valid standard user credentials', async () => {
        await loginPage.login(USERS.standard.username, USERS.standard.password);
      });

      await test.step('Verify user lands on Products inventory page', async () => {
        await expect(page).toHaveURL(/\/inventory\.html$/);
        await expect(inventoryPage.header.pageTitle).toHaveText('Products');
        await expect(inventoryPage.inventoryContainer).toBeVisible();
      });
    },
  );

  test(
    'displays an error when logging in with an invalid password',
    { tag: ['@regression'] },
    async ({ loginPage, page }) => {
      await test.step('Attempt login with wrong password', async () => {
        await loginPage.goto();
        await loginPage.login(USERS.invalidPassword.username, USERS.invalidPassword.password);
      });

      await test.step('Verify error message is displayed and user stays on login page', async () => {
        await expect(loginPage.errorMessage).toBeVisible();
        await expect(loginPage.errorMessage).toHaveText(AUTH_ERRORS.invalidCredentials);
        await expect(page).toHaveURL(/\/$/);
      });
    },
  );

  test(
    'blocks a locked-out user with an appropriate error message',
    { tag: ['@regression'] },
    async ({ loginPage }) => {
      await test.step('Attempt login as locked_out_user', async () => {
        await loginPage.goto();
        await loginPage.login(USERS.lockedOut.username, USERS.lockedOut.password);
      });

      await test.step('Verify locked-out error banner appears', async () => {
        await expect(loginPage.errorMessage).toBeVisible();
        await expect(loginPage.errorMessage).toHaveText(AUTH_ERRORS.lockedOut);
      });
    },
  );

  test(
    'validates that username is required when fields are empty',
    { tag: ['@regression'] },
    async ({ loginPage }) => {
      await test.step('Submit empty login form', async () => {
        await loginPage.goto();
        await loginPage.login('', '');
      });

      await test.step('Verify username required validation error', async () => {
        await expect(loginPage.errorMessage).toHaveText(AUTH_ERRORS.usernameRequired);
      });
    },
  );

  test(
    'validates that password is required when only username is provided',
    { tag: ['@regression'] },
    async ({ loginPage }) => {
      await test.step('Submit username without password', async () => {
        await loginPage.goto();
        await loginPage.login(USERS.standard.username, '');
      });

      await test.step('Verify password required validation error', async () => {
        await expect(loginPage.errorMessage).toHaveText(AUTH_ERRORS.passwordRequired);
      });
    },
  );

  test(
    'logs out cleanly and blocks direct access to protected routes',
    { tag: ['@smoke', '@regression'] },
    async ({ authenticatedInventoryPage, loginPage, page }) => {
      await test.step('Log out via the navigation sidebar', async () => {
        await authenticatedInventoryPage.header.logout();
      });

      await test.step('Verify redirection back to login page', async () => {
        await expect(page).toHaveURL(/\/$/);
        await expect(loginPage.loginButton).toBeVisible();
      });

      await test.step('Verify protected inventory URL requires authentication', async () => {
        await authenticatedInventoryPage.goto();
        await expect(loginPage.errorMessage).toHaveText(AUTH_ERRORS.unauthorizedInventory);
      });
    },
  );
});
