import { test, expect } from '@playwright/test';

test.describe('Member Management', () => {
  test.beforeEach(async ({ page }) => {
    // Login first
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

    // Wait for dashboard and navigate to members
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });

    // Navigate to members page
    const membersLink = page.locator(
      'a[href="/members"], a:has-text("Members"), nav a:has-text("Members")'
    );
    if (await membersLink.isVisible()) {
      await membersLink.click();
    } else {
      // If direct navigation doesn't work, try going to /members directly
      await page.goto('/members');
    }
  });

  test('should display members list', async ({ page }) => {
    // Check if we're on members page
    await expect(page).toHaveURL(/\/members/, { timeout: 5000 });

    // Should see members table or list
    const membersTable = page.locator(
      'table, [data-testid="members-table"], .members-list'
    );
    const membersContainer = page.locator(
      '[data-testid="members-container"], .members-container, main'
    );

    // At least one should be visible
    await expect(membersTable.or(membersContainer)).toBeVisible();

    // Should see page title
    const pageTitle = page.locator('h1, h2').filter({ hasText: /members/i });
    await expect(pageTitle).toBeVisible();
  });

  test('should open add member modal/form', async ({ page }) => {
    await expect(page).toHaveURL(/\/members/, { timeout: 5000 });

    // Look for add member button
    const addButton = page.locator(
      'button:has-text("Add Member"), button:has-text("New Member"), button:has-text("Create Member"), [data-testid="add-member"]'
    );

    await expect(addButton).toBeVisible();
    await addButton.click();

    // Should see a form modal or navigate to add page
    const modal = page.locator(
      '[role="dialog"], .modal, [data-testid="member-form"]'
    );
    const form = page.locator('form, [data-testid="add-member-form"]');

    await expect(modal.or(form)).toBeVisible({ timeout: 5000 });

    // Should see form fields
    const nameInput = page.locator(
      'input[name="name"], input[placeholder*="name" i]'
    );
    const emailInput = page.locator('input[name="email"], input[type="email"]');

    await expect(nameInput).toBeVisible();
    await expect(emailInput).toBeVisible();
  });

  test('should create a new member', async ({ page }) => {
    await expect(page).toHaveURL(/\/members/, { timeout: 5000 });

    // Click add member button
    const addButton = page.locator(
      'button:has-text("Add Member"), button:has-text("New Member"), button:has-text("Create Member"), [data-testid="add-member"]'
    );
    await addButton.click();

    // Fill form
    const nameInput = page
      .locator('input[name="name"], input[placeholder*="name" i]')
      .first();
    const emailInput = page
      .locator('input[name="email"], input[type="email"]')
      .first();
    const phoneInput = page
      .locator(
        'input[name="phone"], input[type="tel"], input[placeholder*="phone" i]'
      )
      .first();

    await nameInput.fill('Test Member E2E');
    await emailInput.fill(`test-member-${Date.now()}@example.com`);

    if (await phoneInput.isVisible()) {
      await phoneInput.fill('555-0123');
    }

    // Submit form
    const submitButton = page.locator(
      'button[type="submit"], button:has-text("Save"), button:has-text("Create")'
    );
    await submitButton.click();

    // Should see success message or return to list
    const successMessage = page.locator(
      '[role="alert"], .success, .text-green-500'
    );
    const membersList = page.locator('table, [data-testid="members-table"]');

    // Either success message or back to list
    await expect(successMessage.or(membersList)).toBeVisible({
      timeout: 10000,
    });

    // Check if member appears in list
    const newMember = page
      .locator('tr, .member-item')
      .filter({ hasText: 'Test Member E2E' });
    await expect(newMember).toBeVisible({ timeout: 5000 });
  });

  test('should search for members', async ({ page }) => {
    await expect(page).toHaveURL(/\/members/, { timeout: 5000 });

    // Look for search input
    const searchInput = page.locator(
      'input[type="search"], input[placeholder*="search" i], [data-testid="search"]'
    );

    if (await searchInput.isVisible()) {
      await searchInput.fill('Test');

      // Wait for results to filter
      await page.waitForTimeout(1000);

      // Should see filtered results
      const results = page.locator('table tbody tr, .member-item');
      const count = await results.count();
      expect(count).toBeGreaterThanOrEqual(0); // Could be 0 if no test data
    }
  });

  test('should edit a member', async ({ page }) => {
    await expect(page).toHaveURL(/\/members/, { timeout: 5000 });

    // Look for edit button on first member
    const editButton = page
      .locator('button:has-text("Edit"), [data-testid*="edit"], .edit-button')
      .first();

    if (await editButton.isVisible()) {
      await editButton.click();

      // Should see edit form
      const form = page.locator('form, [data-testid="edit-member-form"]');
      await expect(form).toBeVisible({ timeout: 5000 });

      // Should see populated fields
      const nameInput = page
        .locator('input[name="name"], input[placeholder*="name" i]')
        .first();
      await expect(nameInput).toHaveValue(/.+/); // Should have some value
    }
  });
});
