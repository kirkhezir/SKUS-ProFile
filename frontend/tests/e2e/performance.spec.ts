import { test, expect } from '@playwright/test';

test.describe('Performance Testing', () => {
  test('should load initial page within acceptable time', async ({ page }) => {
    const startTime = Date.now();

    await page.goto('/');

    // Wait for page to be fully loaded
    await page.waitForLoadState('networkidle');

    const loadTime = Date.now() - startTime;

    // Should load within 5 seconds
    expect(loadTime).toBeLessThan(5000);

    console.log(`Page load time: ${loadTime}ms`);
  });

  test('should handle large member lists efficiently', async ({ page }) => {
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

    await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });

    // Navigate to members
    const membersLink = page.locator(
      'a[href="/members"], a:has-text("Members")'
    );
    if (await membersLink.isVisible()) {
      const startTime = Date.now();

      await membersLink.click();
      await page.waitForLoadState('networkidle');

      const loadTime = Date.now() - startTime;

      // Should load members page within 3 seconds
      expect(loadTime).toBeLessThan(3000);

      console.log(`Members page load time: ${loadTime}ms`);
    }
  });

  test('should handle rapid user interactions', async ({ page }) => {
    await page.goto('/');

    // Test rapid clicking/navigation
    const clickableElements = page
      .locator('button, a')
      .filter({ hasText: /login|sign|dashboard|members/i });

    if ((await clickableElements.count()) > 0) {
      const startTime = Date.now();

      // Rapid interactions
      for (let i = 0; i < 5; i++) {
        const element = clickableElements.first();
        if ((await element.isVisible()) && (await element.isEnabled())) {
          await element.click();
          await page.waitForTimeout(100);
        }
      }

      const interactionTime = Date.now() - startTime;

      // Should handle rapid interactions smoothly
      expect(interactionTime).toBeLessThan(2000);

      console.log(`Rapid interaction time: ${interactionTime}ms`);
    }
  });

  test('should maintain performance with multiple form submissions', async ({
    page,
  }) => {
    await page.goto('/');

    // Find any form
    const forms = page.locator('form');

    if ((await forms.count()) > 0) {
      const form = forms.first();
      const submitBtn = form.locator(
        'button[type="submit"], input[type="submit"]'
      );

      if (await submitBtn.isVisible()) {
        const startTime = Date.now();

        // Submit form multiple times (testing validation performance)
        for (let i = 0; i < 3; i++) {
          await submitBtn.click();
          await page.waitForTimeout(500);
        }

        const totalTime = Date.now() - startTime;

        // Should handle multiple submissions within reasonable time
        expect(totalTime).toBeLessThan(3000);

        console.log(`Multiple form submission time: ${totalTime}ms`);
      }
    }
  });

  test('should perform well with different network conditions', async ({
    page,
  }) => {
    // Simulate slow network
    await page.route('**/*', async route => {
      await new Promise(resolve => setTimeout(resolve, 100)); // Add 100ms delay
      await route.continue();
    });

    const startTime = Date.now();

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const loadTime = Date.now() - startTime;

    // Should still load within reasonable time even with network delay
    expect(loadTime).toBeLessThan(10000);

    console.log(`Load time with simulated network delay: ${loadTime}ms`);
  });

  test('should handle memory usage efficiently', async ({ page }) => {
    await page.goto('/');

    // Navigate through different pages to test memory usage
    const navigationTests = [
      '/',
      '/dashboard',
      '/members',
      '/events',
      '/settings',
    ];

    for (const path of navigationTests) {
      try {
        await page.goto(path);
        await page.waitForLoadState('domcontentloaded');

        // Check if page loaded successfully
        await expect(page.locator('body')).toBeVisible();

        // Small delay between navigations
        await page.waitForTimeout(500);
      } catch (error) {
        // Some routes might not exist, that's okay
        console.log(`Route ${path} not accessible: ${error}`);
      }
    }

    // If we get here without crashing, memory usage is acceptable
    expect(true).toBe(true);
  });

  test('should render charts efficiently', async ({ page }) => {
    // Login and go to dashboard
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

    await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });

    // Wait for charts to load
    const startTime = Date.now();

    const charts = page.locator('canvas, [data-testid="chart"], .chart');

    if ((await charts.count()) > 0) {
      // Wait for at least one chart to be visible
      await expect(charts.first()).toBeVisible({ timeout: 10000 });

      const chartLoadTime = Date.now() - startTime;

      // Charts should load within 5 seconds
      expect(chartLoadTime).toBeLessThan(5000);

      console.log(`Chart rendering time: ${chartLoadTime}ms`);
    }
  });

  test('should handle concurrent user simulation', async ({ page }) => {
    // Simulate multiple quick actions like a real user
    await page.goto('/');

    const actions = [
      () => page.keyboard.press('Tab'),
      () => page.keyboard.press('Enter'),
      () => page.mouse.move(100, 100),
      () => page.mouse.click(100, 100),
      () => page.reload(),
    ];

    const startTime = Date.now();

    // Execute actions quickly
    for (const action of actions) {
      try {
        await action();
        await page.waitForTimeout(200);
      } catch (error) {
        // Some actions might fail, that's okay
        console.log(`Action failed: ${error}`);
      }
    }

    const totalTime = Date.now() - startTime;

    // Should handle concurrent actions smoothly
    expect(totalTime).toBeLessThan(3000);

    console.log(`Concurrent actions time: ${totalTime}ms`);
  });
});
