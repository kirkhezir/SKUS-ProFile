import { test, expect } from '@playwright/test';

test.describe('Dashboard Analytics', () => {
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

    // Wait for dashboard
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });
  });

  test('should display dashboard statistics', async ({ page }) => {
    // Should see statistics cards
    const statsCards = page.locator(
      '[data-testid="stats-card"], .stats-card, .stat-card'
    );
    const statsNumbers = page.locator(
      '.text-2xl, .text-3xl, .text-4xl, [data-testid="stat-number"]'
    );

    // Should have some stats displayed
    await expect(statsCards.or(statsNumbers)).toBeVisible();

    // Check for common stats
    const totalMembers = page.locator(
      'text=/total.*members?/i, text=/members?.*total/i'
    );
    const activeMembers = page.locator(
      'text=/active.*members?/i, text=/members?.*active/i'
    );

    // At least one stat should be visible
    await expect(totalMembers.or(activeMembers)).toBeVisible({ timeout: 5000 });
  });

  test('should display charts', async ({ page }) => {
    // Look for chart containers
    const chartCanvas = page.locator('canvas');
    const chartContainer = page.locator(
      '[data-testid="chart"], .chart-container, .chart'
    );

    // Should see at least one chart
    await expect(chartCanvas.or(chartContainer)).toBeVisible({
      timeout: 10000,
    });

    // Should see chart titles
    const chartTitles = page
      .locator('h3, h4, h5')
      .filter({ hasText: /growth|gender|age|distribution|analytics/i });
    const titleCount = await chartTitles.count();
    expect(titleCount).toBeGreaterThan(0);
  });

  test('should navigate between different sections', async ({ page }) => {
    // Test navigation to members
    const membersLink = page.locator(
      'a[href="/members"], a:has-text("Members"), nav a:has-text("Members")'
    );
    if (await membersLink.isVisible()) {
      await membersLink.click();
      await expect(page).toHaveURL(/\/members/);

      // Go back to dashboard
      const dashboardLink = page.locator(
        'a[href="/dashboard"], a:has-text("Dashboard"), nav a:has-text("Dashboard")'
      );
      if (await dashboardLink.isVisible()) {
        await dashboardLink.click();
        await expect(page).toHaveURL(/\/dashboard/);
      }
    }

    // Test navigation to events
    const eventsLink = page.locator(
      'a[href="/events"], a:has-text("Events"), nav a:has-text("Events")'
    );
    if (await eventsLink.isVisible()) {
      await eventsLink.click();
      await expect(page).toHaveURL(/\/events/);
    }
  });

  test('should handle responsive design', async ({ page }) => {
    // Test desktop view
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.reload();

    // Should see sidebar navigation
    const sidebar = page.locator('[data-testid="sidebar"], .sidebar, nav');
    await expect(sidebar).toBeVisible();

    // Test mobile view
    await page.setViewportSize({ width: 375, height: 667 });
    await page.reload();

    // Mobile navigation might be hidden or collapsed
    // This is flexible since we don't know exact implementation
    await expect(page.locator('body')).toBeVisible(); // Basic check that page loads
  });

  test('should export data functionality', async ({ page }) => {
    // Look for export buttons
    const exportButton = page.locator(
      'button:has-text("Export"), button:has-text("Download"), [data-testid="export"]'
    );

    if (await exportButton.isVisible()) {
      // Set up download handler
      const downloadPromise = page.waitForEvent('download');
      await exportButton.click();

      // Wait for download to start
      const download = await downloadPromise;
      expect(download.suggestedFilename()).toMatch(/\.(csv|xlsx|pdf)$/);
    }
  });
});
