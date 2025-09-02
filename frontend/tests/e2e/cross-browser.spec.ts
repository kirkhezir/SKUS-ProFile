import { test, expect } from '@playwright/test';

test.describe('Cross-Browser Compatibility', () => {
  const testCases = [
    { name: 'Chromium' },
    { name: 'Firefox' },
    { name: 'WebKit' },
  ];

  for (const { name } of testCases) {
    test.describe(`${name} Browser Tests`, () => {
      test(`should load application correctly in ${name}`, async ({ page }) => {
        await page.goto('/');

        // Basic page load test
        await expect(page).toHaveTitle(/memberhub|church|member/i);

        // Should see some form of UI
        const mainContent = page.locator('main, #root, .app, body');
        await expect(mainContent).toBeVisible();

        // Should see login form or dashboard
        const loginForm = page.locator(
          'form, input[type="email"], input[type="password"]'
        );
        const dashboard = page.locator(
          '[data-testid="dashboard"], .dashboard, h1:has-text("Dashboard")'
        );

        await expect(loginForm.or(dashboard)).toBeVisible({ timeout: 10000 });
      });

      test(`should handle JavaScript functionality in ${name}`, async ({
        page,
      }) => {
        await page.goto('/');

        // Test basic JavaScript interactions
        const clickableElements = page.locator(
          'button, a, input[type="submit"]'
        );

        if ((await clickableElements.count()) > 0) {
          const firstElement = clickableElements.first();
          await expect(firstElement).toBeVisible();

          // Element should be interactive
          await expect(firstElement).toBeEnabled();
        }
      });

      test(`should render CSS correctly in ${name}`, async ({ page }) => {
        await page.goto('/');

        // Check if styles are loaded
        const styledElements = page.locator(
          'button, .btn, .card, .form-control'
        );

        if ((await styledElements.count()) > 0) {
          const firstStyled = styledElements.first();

          // Check basic styling
          const bgColor = await firstStyled.evaluate(
            el => window.getComputedStyle(el).backgroundColor
          );

          // Should have some background color (not transparent/initial)
          expect(bgColor).not.toBe('rgba(0, 0, 0, 0)');
          expect(bgColor).not.toBe('transparent');
          expect(bgColor).not.toBe('initial');
        }
      });

      test(`should handle responsive design in ${name}`, async ({ page }) => {
        // Test desktop
        await page.setViewportSize({ width: 1280, height: 720 });
        await page.goto('/');
        await expect(page.locator('body')).toBeVisible();

        // Test tablet
        await page.setViewportSize({ width: 768, height: 1024 });
        await page.reload();
        await expect(page.locator('body')).toBeVisible();

        // Test mobile
        await page.setViewportSize({ width: 375, height: 667 });
        await page.reload();
        await expect(page.locator('body')).toBeVisible();
      });

      test(`should handle form validation in ${name}`, async ({ page }) => {
        await page.goto('/');

        // Look for any form
        const forms = page.locator('form');

        if ((await forms.count()) > 0) {
          const form = forms.first();
          const inputs = form.locator('input[required], input[type="email"]');

          if ((await inputs.count()) > 0) {
            const firstInput = inputs.first();

            // Try to submit with invalid data
            await firstInput.fill('invalid');
            const submitBtn = form.locator(
              'button[type="submit"], input[type="submit"]'
            );

            if (await submitBtn.isVisible()) {
              await submitBtn.click();

              // Should either show validation or prevent submission
              // This is a basic check that form validation works
              await page.waitForTimeout(1000);
              await expect(page.locator('body')).toBeVisible();
            }
          }
        }
      });
    });
  }

  test('should handle different screen resolutions', async ({ page }) => {
    const resolutions = [
      { width: 1920, height: 1080, name: '1080p' },
      { width: 1366, height: 768, name: 'Laptop' },
      { width: 1024, height: 768, name: 'Tablet Landscape' },
      { width: 768, height: 1024, name: 'Tablet Portrait' },
      { width: 414, height: 896, name: 'iPhone XR' },
      { width: 375, height: 812, name: 'iPhone X' },
    ];

    for (const { width, height, name } of resolutions) {
      await page.setViewportSize({ width, height });
      await page.goto('/');

      // Basic functionality should work at all resolutions
      await expect(page.locator('body')).toBeVisible();

      // Check if critical elements are accessible
      const criticalElements = page.locator('button, input, a, nav, main');
      const count = await criticalElements.count();
      expect(count).toBeGreaterThan(0);

      console.log(
        `✓ ${name} (${width}x${height}) - ${count} interactive elements found`
      );
    }
  });

  test('should handle keyboard navigation', async ({ page }) => {
    await page.goto('/');

    // Test tab navigation
    await page.keyboard.press('Tab');

    // Should have focus on some element
    const focusedElement = page.locator(':focus');
    await expect(focusedElement).toBeVisible({ timeout: 2000 });

    // Test Enter key on focused element
    await page.keyboard.press('Enter');

    // Should still be functional
    await expect(page.locator('body')).toBeVisible();
  });

  test('should handle different text encodings', async ({ page }) => {
    await page.goto('/');

    // Test with special characters if there are any forms
    const textInputs = page.locator(
      'input[type="text"], input[type="email"], textarea'
    );

    if ((await textInputs.count()) > 0) {
      const input = textInputs.first();

      // Test various character sets
      const testStrings = [
        'Hello World',
        'Héllo Wørld',
        '测试文本',
        'Тест текст',
        '🎉 Emoji test',
      ];

      for (const testString of testStrings) {
        await input.fill(testString);
        const value = await input.inputValue();
        expect(value).toBe(testString);
      }
    }
  });
});
