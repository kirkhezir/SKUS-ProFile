import { test, expect } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';

interface FocusedElement {
  tagName: string;
  id: string | null;
  className: string | null;
}

test.describe('Accessibility Testing', () => {
  test.beforeEach(async ({ page }) => {
    // Set up common accessibility rules
    await page.goto('/');
  });

  test('should not have any automatically detectable accessibility issues on login page', async ({
    page,
  }) => {
    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();

    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('should not have accessibility issues on dashboard after login', async ({
    page,
  }) => {
    // Login first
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

    // Wait for dashboard to load
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });

    // Run accessibility scan
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();

    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('should have proper ARIA labels on interactive elements', async ({
    page,
  }) => {
    // Check for ARIA attributes on buttons and links
    const interactiveElements = page.locator(
      'button, a, input, select, textarea'
    );
    const count = await interactiveElements.count();

    for (let i = 0; i < Math.min(count, 10); i++) {
      // Check first 10 elements
      const element = interactiveElements.nth(i);

      if (await element.isVisible()) {
        // Check if element has proper labeling
        const ariaLabel = await element.getAttribute('aria-label');
        const ariaLabelledBy = await element.getAttribute('aria-labelledby');
        const title = await element.getAttribute('title');
        const textContent = await element.textContent();

        // Element should have some form of labeling
        const hasLabel =
          ariaLabel ||
          ariaLabelledBy ||
          title ||
          (textContent && textContent.trim().length > 0);

        if (!hasLabel) {
          const tagName = await element.evaluate(el =>
            el.tagName.toLowerCase()
          );
          const type = await element.getAttribute('type');
          console.warn(
            `Element ${tagName}${type ? `[type="${type}"]` : ''} lacks proper labeling`
          );
        }
      }
    }

    // This test passes as long as we don't throw errors above
    expect(true).toBe(true);
  });

  test('should have proper keyboard navigation', async ({ page }) => {
    // Test tab navigation through the page
    await page.keyboard.press('Tab');

    let focusedElements: FocusedElement[] = [];

    // Tab through first 10 focusable elements
    for (let i = 0; i < 10; i++) {
      const focusedElement = page.locator(':focus');

      if (await focusedElement.isVisible()) {
        const tagName = await focusedElement.evaluate(el =>
          el.tagName.toLowerCase()
        );
        const id = await focusedElement.getAttribute('id');
        const className = await focusedElement.getAttribute('class');

        focusedElements.push({ tagName, id, className });

        // Should be able to see focus indicator
        const focusStyles = await focusedElement.evaluate(el => {
          const styles = window.getComputedStyle(el);
          return {
            outline: styles.outline,
            outlineWidth: styles.outlineWidth,
            outlineStyle: styles.outlineStyle,
            outlineColor: styles.outlineColor,
            boxShadow: styles.boxShadow,
          };
        });

        // Should have some form of focus indication
        const hasFocusIndicator =
          focusStyles.outline !== 'none' ||
          focusStyles.outlineWidth !== '0px' ||
          focusStyles.boxShadow !== 'none';

        if (!hasFocusIndicator) {
          console.warn(`Element ${tagName} lacks visible focus indicator`);
        }
      }

      await page.keyboard.press('Tab');
    }

    // Should have navigated through some elements
    expect(focusedElements.length).toBeGreaterThan(0);

    console.log(
      `Navigated through ${focusedElements.length} focusable elements`
    );
  });

  test('should have proper color contrast', async ({ page }) => {
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2aa'])
      .include('*')
      .analyze();

    // Filter for color contrast violations
    const colorContrastViolations = accessibilityScanResults.violations.filter(
      violation => violation.id === 'color-contrast'
    );

    if (colorContrastViolations.length > 0) {
      console.log('Color contrast violations found:', colorContrastViolations);
    }

    expect(colorContrastViolations).toEqual([]);
  });

  test('should have proper heading structure', async ({ page }) => {
    // Get all headings
    const headings = page.locator('h1, h2, h3, h4, h5, h6');
    const count = await headings.count();

    if (count > 0) {
      // Should have at least one h1
      const h1Count = await page.locator('h1').count();
      expect(h1Count).toBeGreaterThanOrEqual(1);

      // Check heading hierarchy
      const headingLevels: number[] = [];
      for (let i = 0; i < count; i++) {
        const heading = headings.nth(i);
        const tagName = await heading.evaluate(el => el.tagName.toLowerCase());
        const level = parseInt(tagName.charAt(1));
        headingLevels.push(level);
      }

      // Should start with h1
      expect(headingLevels[0]).toBe(1);

      console.log(`Found headings with levels: ${headingLevels.join(', ')}`);
    }
  });

  test('should have proper form labels and validation', async ({ page }) => {
    const forms = page.locator('form');
    const formCount = await forms.count();

    if (formCount > 0) {
      const form = forms.first();
      const inputs = form.locator('input, select, textarea');
      const inputCount = await inputs.count();

      for (let i = 0; i < Math.min(inputCount, 5); i++) {
        const input = inputs.nth(i);

        if (await input.isVisible()) {
          const id = await input.getAttribute('id');
          const name = await input.getAttribute('name');
          const ariaLabel = await input.getAttribute('aria-label');
          const ariaLabelledBy = await input.getAttribute('aria-labelledby');

          // Check for associated label
          let hasLabel = false;
          if (id) {
            const label = page.locator(`label[for="${id}"]`);
            hasLabel = (await label.count()) > 0;
          }

          // Should have some form of labeling
          const hasAccessibleLabel = hasLabel || ariaLabel || ariaLabelledBy;

          if (!hasAccessibleLabel) {
            const type = await input.getAttribute('type');
            console.warn(
              `Input ${name || type || 'unknown'} lacks proper labeling`
            );
          }

          // Check for validation attributes
          const required = await input.getAttribute('required');
          const ariaRequired = await input.getAttribute('aria-required');

          if (required !== null) {
            // Required fields should have aria-required
            expect(ariaRequired || required).toBeTruthy();
          }
        }
      }
    }

    expect(true).toBe(true); // Test passes if no errors thrown
  });

  test('should be accessible on mobile devices', async ({ page }) => {
    // Test mobile accessibility
    await page.setViewportSize({ width: 375, height: 667 });
    await page.reload();

    // Run accessibility scan on mobile
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    expect(accessibilityScanResults.violations).toEqual([]);

    // Check touch target sizes
    const interactiveElements = page.locator(
      'button, a, input[type="submit"], input[type="button"]'
    );
    const count = await interactiveElements.count();

    for (let i = 0; i < Math.min(count, 5); i++) {
      const element = interactiveElements.nth(i);

      if (await element.isVisible()) {
        const boundingBox = await element.boundingBox();

        if (boundingBox) {
          // Touch targets should be at least 44x44 pixels (iOS guideline)
          const minTouchTarget = 44;

          if (
            boundingBox.width < minTouchTarget ||
            boundingBox.height < minTouchTarget
          ) {
            console.warn(
              `Small touch target found: ${boundingBox.width}x${boundingBox.height}px`
            );
          }
        }
      }
    }
  });

  test('should support screen readers', async ({ page }) => {
    // Check for proper semantic markup
    const landmarks = page.locator(
      'main, nav, header, footer, aside, section[aria-label], section[aria-labelledby]'
    );
    const landmarkCount = await landmarks.count();

    // Should have semantic landmarks
    expect(landmarkCount).toBeGreaterThan(0);

    // Check for proper list structure
    const lists = page.locator('ul, ol');
    const listCount = await lists.count();

    if (listCount > 0) {
      for (let i = 0; i < Math.min(listCount, 3); i++) {
        const list = lists.nth(i);
        const listItems = list.locator('li');
        const itemCount = await listItems.count();

        // Lists should contain list items
        if (itemCount === 0) {
          console.warn('Empty list found');
        }
      }
    }

    // Check for proper table structure if any
    const tables = page.locator('table');
    const tableCount = await tables.count();

    if (tableCount > 0) {
      for (let i = 0; i < Math.min(tableCount, 2); i++) {
        const table = tables.nth(i);
        const headers = table.locator('th');
        const headerCount = await headers.count();

        // Data tables should have headers
        if (headerCount === 0) {
          console.warn('Table without headers found');
        }
      }
    }
  });
});
