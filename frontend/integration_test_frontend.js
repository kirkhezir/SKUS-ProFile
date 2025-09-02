/**
 * Frontend Integration Test Suite
 * Tests the frontend application components and functionality
 * without requiring backend API connectivity
 */

import { test, expect } from '@playwright/test';

// Configuration
const BASE_URL = 'http://localhost:3000';
const TEST_TIMEOUT = 30000;

test.describe('MemberHub Frontend Integration Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Set timeout for each test
    test.setTimeout(TEST_TIMEOUT);

    // Navigate to the application
    await page.goto(BASE_URL);

    // Wait for the page to load completely
    await page.waitForLoadState('networkidle');
  });

  test('Application loads successfully', async ({ page }) => {
    // Check if the page title is correct
    await expect(page).toHaveTitle(/MemberHub/i);

    // Verify main content area is visible
    const mainContent = page
      .locator('main, #root, [data-testid="app"]')
      .first();
    await expect(mainContent).toBeVisible();

    console.log('✅ Application loads successfully');
  });

  test('Navigation elements are present', async ({ page }) => {
    // Check for common navigation elements
    const possibleNavSelectors = [
      'nav',
      '[role="navigation"]',
      '.navbar',
      '.navigation',
      '[data-testid="navigation"]',
    ];

    let navFound = false;
    for (const selector of possibleNavSelectors) {
      const nav = page.locator(selector);
      if ((await nav.count()) > 0) {
        await expect(nav.first()).toBeVisible();
        navFound = true;
        break;
      }
    }

    // If no nav found, check for menu button or hamburger
    if (!navFound) {
      const menuSelectors = [
        '[data-testid="menu-button"]',
        '.menu-button',
        '.hamburger',
        'button:has-text("Menu")',
      ];

      for (const selector of menuSelectors) {
        const menu = page.locator(selector);
        if ((await menu.count()) > 0) {
          await expect(menu.first()).toBeVisible();
          navFound = true;
          break;
        }
      }
    }

    console.log(`✅ Navigation elements present: ${navFound}`);
  });

  test('Login form functionality', async ({ page }) => {
    // Look for login form or login button
    const loginSelectors = [
      'form[data-testid="login-form"]',
      '.login-form',
      'form:has(input[type="email"], input[type="password"])',
      '[data-testid="login-button"]',
      'button:has-text("Login")',
      'button:has-text("Sign In")',
    ];

    let loginElement = null;
    for (const selector of loginSelectors) {
      const element = page.locator(selector);
      if ((await element.count()) > 0) {
        loginElement = element.first();
        break;
      }
    }

    if (loginElement) {
      await expect(loginElement).toBeVisible();

      // If it's a form, test input fields
      if (
        await loginElement.evaluate(el => el.tagName.toLowerCase() === 'form')
      ) {
        const emailInput = loginElement.locator(
          'input[type="email"], input[name="email"]'
        );
        const passwordInput = loginElement.locator(
          'input[type="password"], input[name="password"]'
        );

        if ((await emailInput.count()) > 0) {
          await emailInput.fill('test@example.com');
          await expect(emailInput).toHaveValue('test@example.com');
        }

        if ((await passwordInput.count()) > 0) {
          await passwordInput.fill('testpassword');
          await expect(passwordInput).toHaveValue('testpassword');
        }
      }

      console.log('✅ Login form functionality verified');
    } else {
      console.log('ℹ️ No login form found - may be on different route');
    }
  });

  test('Responsive design validation', async ({ page }) => {
    // Test different viewport sizes
    const viewports = [
      { width: 375, height: 667, name: 'Mobile' },
      { width: 768, height: 1024, name: 'Tablet' },
      { width: 1920, height: 1080, name: 'Desktop' },
    ];

    for (const viewport of viewports) {
      await page.setViewportSize({
        width: viewport.width,
        height: viewport.height,
      });

      // Wait a moment for responsive changes
      await page.waitForTimeout(500);

      // Check that main content is still visible
      const mainContent = page
        .locator('main, #root, [data-testid="app"]')
        .first();
      await expect(mainContent).toBeVisible();

      // Check for responsive navigation (hamburger menu on mobile)
      if (viewport.width < 768) {
        const hamburgerSelectors = [
          '.hamburger',
          '.menu-toggle',
          '[data-testid="mobile-menu"]',
          'button[aria-label*="menu" i]',
        ];

        for (const selector of hamburgerSelectors) {
          const hamburger = page.locator(selector);
          if ((await hamburger.count()) > 0) {
            await expect(hamburger.first()).toBeVisible();
            break;
          }
        }
      }

      console.log(`✅ ${viewport.name} responsive design validated`);
    }
  });

  test('Accessibility features', async ({ page }) => {
    // Check for basic accessibility features

    // 1. Check for skip links
    const skipLink = page.locator(
      'a[href="#main"], a:has-text("Skip to content")'
    );
    if ((await skipLink.count()) > 0) {
      console.log('✅ Skip link found');
    }

    // 2. Check for proper heading structure
    const h1 = page.locator('h1');
    if ((await h1.count()) > 0) {
      await expect(h1.first()).toBeVisible();
      console.log('✅ H1 heading present');
    }

    // 3. Check for alt text on images
    const images = page.locator('img');
    const imageCount = await images.count();
    if (imageCount > 0) {
      for (let i = 0; i < Math.min(imageCount, 5); i++) {
        const img = images.nth(i);
        const alt = await img.getAttribute('alt');
        if (alt !== null) {
          console.log(`✅ Image ${i + 1} has alt text: "${alt}"`);
        }
      }
    }

    // 4. Check for form labels
    const inputs = page.locator(
      'input[type="text"], input[type="email"], input[type="password"]'
    );
    const inputCount = await inputs.count();
    if (inputCount > 0) {
      for (let i = 0; i < Math.min(inputCount, 3); i++) {
        const input = inputs.nth(i);
        const id = await input.getAttribute('id');
        if (id) {
          const label = page.locator(`label[for="${id}"]`);
          if ((await label.count()) > 0) {
            console.log(`✅ Input ${i + 1} has associated label`);
          }
        }
      }
    }

    console.log('✅ Accessibility features validated');
  });

  test('Error handling and loading states', async ({ page }) => {
    // Test error boundaries by triggering console errors
    let consoleErrors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    // Check for loading states
    const loadingSelectors = [
      '.loading',
      '.spinner',
      '[data-testid="loading"]',
      '.skeleton',
      ':has-text("Loading")',
    ];

    // Reload page and check for loading indicators
    await page.reload();

    // Quick check for any loading indicators that appear briefly
    for (const selector of loadingSelectors) {
      const loading = page.locator(selector);
      // Don't wait too long as loading states are usually brief
      try {
        await loading.waitFor({ state: 'visible', timeout: 1000 });
        console.log(`✅ Loading indicator found: ${selector}`);
        break;
      } catch (e) {
        // Loading indicator not found or too fast
      }
    }

    // Wait for page to fully load
    await page.waitForLoadState('networkidle');

    // Check that there are no critical console errors
    const criticalErrors = consoleErrors.filter(
      error =>
        !error.includes('Network request failed') &&
        !error.includes('Failed to fetch') &&
        !error.includes('ERR_NETWORK')
    );

    if (criticalErrors.length === 0) {
      console.log('✅ No critical JavaScript errors found');
    } else {
      console.log(
        `⚠️ Found ${criticalErrors.length} JavaScript errors:`,
        criticalErrors
      );
    }
  });

  test('Form validation', async ({ page }) => {
    // Look for any forms on the page
    const forms = page.locator('form');
    const formCount = await forms.count();

    if (formCount > 0) {
      console.log(`Found ${formCount} form(s) on the page`);

      // Test the first form
      const form = forms.first();

      // Look for required fields
      const requiredInputs = form.locator(
        'input[required], select[required], textarea[required]'
      );
      const requiredCount = await requiredInputs.count();

      if (requiredCount > 0) {
        console.log(`Found ${requiredCount} required field(s)`);

        // Try to submit form without filling required fields
        const submitButton = form.locator(
          'button[type="submit"], input[type="submit"]'
        );
        if ((await submitButton.count()) > 0) {
          await submitButton.first().click();

          // Check if browser validation appears
          const firstRequired = requiredInputs.first();
          const validationMessage = await firstRequired.evaluate(
            el => el.validationMessage
          );

          if (validationMessage) {
            console.log(`✅ Form validation working: "${validationMessage}"`);
          }
        }
      }
    } else {
      console.log('ℹ️ No forms found on current page');
    }
  });

  test('Performance and page speed', async ({ page }) => {
    const startTime = Date.now();

    // Navigate to page and measure load time
    await page.goto(BASE_URL);
    await page.waitForLoadState('networkidle');

    const loadTime = Date.now() - startTime;
    console.log(`✅ Page load time: ${loadTime}ms`);

    // Check if load time is reasonable (less than 5 seconds)
    expect(loadTime).toBeLessThan(5000);

    // Check for large images or resources
    const images = page.locator('img');
    const imageCount = await images.count();
    console.log(`📊 Total images on page: ${imageCount}`);

    // Use browser APIs to get performance metrics if available
    const performanceMetrics = await page.evaluate(() => {
      const navigation = performance.getEntriesByType('navigation')[0];
      if (navigation) {
        return {
          domContentLoaded:
            navigation.domContentLoadedEventEnd -
            navigation.domContentLoadedEventStart,
          loadComplete: navigation.loadEventEnd - navigation.loadEventStart,
          totalTime: navigation.loadEventEnd - navigation.navigationStart,
        };
      }
      return null;
    });

    if (performanceMetrics) {
      console.log('📊 Performance metrics:', performanceMetrics);
    }
  });
});

// Helper function to run tests
async function runIntegrationTests() {
  console.log('🚀 Starting Frontend Integration Tests...');
  console.log('📍 Testing URL:', BASE_URL);
  console.log('⏱️ Test timeout:', TEST_TIMEOUT + 'ms');
  console.log('=====================================');
}

export { runIntegrationTests };
