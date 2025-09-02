import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display login form on initial load', async ({ page }) => {
    // Check if we're redirected to login or login form is visible
    await expect(page).toHaveURL(/\/(login)?/);

    // Look for login form elements
    const emailInput = page.locator(
      'input[type="email"], input[name="email"], input[placeholder*="email" i]'
    );
    const passwordInput = page.locator(
      'input[type="password"], input[name="password"], input[placeholder*="password" i]'
    );
    const loginButton = page.locator(
      'button[type="submit"], button:has-text("Sign In"), button:has-text("Login")'
    );

    await expect(emailInput).toBeVisible();
    await expect(passwordInput).toBeVisible();
    await expect(loginButton).toBeVisible();
  });

  test('should show validation errors for invalid login', async ({ page }) => {
    // Try to find and interact with login form
    const emailInput = page
      .locator(
        'input[type="email"], input[name="email"], input[placeholder*="email" i]'
      )
      .first();
    const passwordInput = page
      .locator(
        'input[type="password"], input[name="password"], input[placeholder*="password" i]'
      )
      .first();
    const loginButton = page
      .locator(
        'button[type="submit"], button:has-text("Sign In"), button:has-text("Login")'
      )
      .first();

    // Fill invalid credentials
    await emailInput.fill('invalid-email');
    await passwordInput.fill('wrong-password');
    await loginButton.click();

    // Check for error messages
    const errorMessage = page.locator(
      '[role="alert"], .error, .text-red-500, .text-danger'
    );
    await expect(errorMessage).toBeVisible({ timeout: 5000 });
  });

  test('should login successfully with valid credentials', async ({ page }) => {
    // Try to find and interact with login form
    const emailInput = page
      .locator(
        'input[type="email"], input[name="email"], input[placeholder*="email" i]'
      )
      .first();
    const passwordInput = page
      .locator(
        'input[type="password"], input[name="password"], input[placeholder*="password" i]'
      )
      .first();
    const loginButton = page
      .locator(
        'button[type="submit"], button:has-text("Sign In"), button:has-text("Login")'
      )
      .first();

    // Fill valid credentials (using test user from backend)
    await emailInput.fill('admin@example.com');
    await passwordInput.fill('password123');
    await loginButton.click();

    // Should be redirected to dashboard
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });

    // Should see dashboard elements
    const dashboardTitle = page
      .locator('h1, h2, h3')
      .filter({ hasText: /dashboard|members|welcome/i });
    await expect(dashboardTitle).toBeVisible({ timeout: 5000 });
  });

  test('should logout successfully', async ({ page }) => {
    // First login
    await page.goto('/');
    const emailInput = page
      .locator(
        'input[type="email"], input[name="email"], input[placeholder*="email" i]'
      )
      .first();
    const passwordInput = page
      .locator(
        'input[type="password"], input[name="password"], input[placeholder*="password" i]'
      )
      .first();
    const loginButton = page
      .locator(
        'button[type="submit"], button:has-text("Sign In"), button:has-text("Login")'
      )
      .first();

    await emailInput.fill('admin@example.com');
    await passwordInput.fill('password123');
    await loginButton.click();

    // Wait for dashboard
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });

    // Find and click logout button
    const logoutButton = page.locator(
      'button:has-text("Logout"), button:has-text("Sign Out"), a:has-text("Logout")'
    );
    await logoutButton.click();

    // Should be redirected back to login
    await expect(page).toHaveURL(/\/(login)?/, { timeout: 5000 });
  });
});
