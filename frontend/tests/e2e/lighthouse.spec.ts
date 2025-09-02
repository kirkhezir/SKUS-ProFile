import { test, expect } from '@playwright/test';
import { playAudit } from 'playwright-lighthouse';

interface NetworkRequest {
  url: string;
  method: string;
  resourceType: string;
}

interface WebVitals {
  FCP?: number;
  LCP?: number;
  CLS?: number;
  TTFB?: number;
  domContentLoaded?: number;
  loadComplete?: number;
}

interface LayoutShift extends PerformanceEntry {
  value: number;
  hadRecentInput: boolean;
}

interface PerformanceMemory {
  usedJSHeapSize: number;
  totalJSHeapSize: number;
  jsHeapSizeLimit: number;
}

interface ImageRequest {
  url: string;
  size: number;
  format: string;
}

test.describe('Performance Testing with Lighthouse', () => {
  test('should meet Lighthouse performance thresholds', async ({ page }) => {
    await page.goto('/');

    // Run Lighthouse audit
    await playAudit({
      page,
      thresholds: {
        performance: 60, // Minimum performance score
        accessibility: 90, // Minimum accessibility score
        'best-practices': 80, // Minimum best practices score
        seo: 80, // Minimum SEO score
      },
      port: 9222,
    });
  });

  test('should have fast page load times', async ({ page }) => {
    const startTime = Date.now();

    // Navigate to page
    await page.goto('/');

    // Wait for page to be fully loaded
    await page.waitForLoadState('networkidle');

    const loadTime = Date.now() - startTime;

    // Should load within 3 seconds
    expect(loadTime).toBeLessThan(3000);

    console.log(`Page load time: ${loadTime}ms`);
  });

  test('should have optimized resource loading', async ({ page }) => {
    // Monitor network requests
    const requests: NetworkRequest[] = [];

    page.on('request', request => {
      requests.push({
        url: request.url(),
        method: request.method(),
        resourceType: request.resourceType(),
      });
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Analyze requests
    const jsRequests = requests.filter(req => req.resourceType === 'script');
    const cssRequests = requests.filter(
      req => req.resourceType === 'stylesheet'
    );
    const imageRequests = requests.filter(req => req.resourceType === 'image');

    console.log(`Total requests: ${requests.length}`);
    console.log(`JavaScript files: ${jsRequests.length}`);
    console.log(`CSS files: ${cssRequests.length}`);
    console.log(`Images: ${imageRequests.length}`);

    // Should not have excessive requests
    expect(requests.length).toBeLessThan(50);

    // Should not load too many JS files
    expect(jsRequests.length).toBeLessThan(10);
  });

  test('should have good Core Web Vitals', async ({ page }) => {
    await page.goto('/');

    // Measure Core Web Vitals
    const metrics = await page.evaluate(() => {
      return new Promise(resolve => {
        const observer = new PerformanceObserver(list => {
          const entries = list.getEntries();
          const webVitals: WebVitals = {};

          entries.forEach(entry => {
            if (entry.name === 'first-contentful-paint') {
              webVitals.FCP = entry.startTime;
            }
            if (entry.entryType === 'largest-contentful-paint') {
              webVitals.LCP = entry.startTime;
            }
            if (entry.entryType === 'layout-shift') {
              const layoutShift = entry as LayoutShift;
              if (!layoutShift.hadRecentInput) {
                webVitals.CLS = (webVitals.CLS || 0) + layoutShift.value;
              }
            }
          });

          // Also get navigation timing
          const navigation = performance.getEntriesByType(
            'navigation'
          )[0] as PerformanceNavigationTiming;
          if (navigation) {
            webVitals.TTFB = navigation.responseStart - navigation.requestStart;
            webVitals.domContentLoaded =
              navigation.domContentLoadedEventEnd - navigation.fetchStart;
            webVitals.loadComplete =
              navigation.loadEventEnd - navigation.fetchStart;
          }

          setTimeout(() => resolve(webVitals), 2000);
        });

        observer.observe({
          entryTypes: ['paint', 'largest-contentful-paint', 'layout-shift'],
        });
      });
    });

    console.log('Core Web Vitals:', metrics);

    const typedMetrics = metrics as WebVitals;

    // Check Core Web Vitals thresholds
    if (typedMetrics.FCP) {
      // First Contentful Paint should be < 1.8s
      expect(typedMetrics.FCP).toBeLessThan(1800);
    }

    if (typedMetrics.LCP) {
      // Largest Contentful Paint should be < 2.5s
      expect(typedMetrics.LCP).toBeLessThan(2500);
    }

    if (typedMetrics.CLS !== undefined) {
      // Cumulative Layout Shift should be < 0.1
      expect(typedMetrics.CLS).toBeLessThan(0.1);
    }

    if (typedMetrics.TTFB) {
      // Time to First Byte should be < 600ms
      expect(typedMetrics.TTFB).toBeLessThan(600);
    }
  });

  test('should handle large datasets efficiently', async ({ page }) => {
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

    // Navigate to members page
    const membersLink = page.locator(
      'a[href="/members"], a:has-text("Members")'
    );
    if (await membersLink.isVisible()) {
      const startTime = Date.now();

      await membersLink.click();
      await page.waitForLoadState('networkidle');

      const loadTime = Date.now() - startTime;

      // Large datasets should still load reasonably fast
      expect(loadTime).toBeLessThan(5000);

      // Check if pagination or virtualization is implemented
      const paginationControls = page.locator(
        '.pagination, [aria-label*="pagination"], button:has-text("Next"), button:has-text("Previous")'
      );
      const hasVirtualization =
        (await page
          .locator('[data-testid*="virtual"], .virtual-list')
          .count()) > 0;
      const hasPagination = (await paginationControls.count()) > 0;

      console.log(`Members page load time: ${loadTime}ms`);
      console.log(`Has pagination: ${hasPagination}`);
      console.log(`Has virtualization: ${hasVirtualization}`);

      // For large datasets, should have either pagination or virtualization
      if (loadTime > 2000) {
        expect(hasPagination || hasVirtualization).toBe(true);
      }
    }
  });

  test('should have optimized bundle size', async ({ page }) => {
    // Monitor script loading
    const scriptSizes: number[] = [];

    page.on('response', async response => {
      if (response.url().includes('.js') && response.status() === 200) {
        try {
          const buffer = await response.body();
          scriptSizes.push(buffer.length);
        } catch {
          // Ignore errors for scripts we can't access
        }
      }
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    if (scriptSizes.length > 0) {
      const totalSize = scriptSizes.reduce((sum, size) => sum + size, 0);
      const averageSize = totalSize / scriptSizes.length;
      const largestBundle = Math.max(...scriptSizes);

      console.log(`Total JS size: ${(totalSize / 1024).toFixed(2)} KB`);
      console.log(`Average bundle size: ${(averageSize / 1024).toFixed(2)} KB`);
      console.log(`Largest bundle: ${(largestBundle / 1024).toFixed(2)} KB`);

      // Total JS should be reasonable (< 1MB)
      expect(totalSize).toBeLessThan(1024 * 1024);

      // Largest single bundle should be reasonable (< 500KB)
      expect(largestBundle).toBeLessThan(512 * 1024);
    }
  });

  test('should handle memory usage efficiently', async ({ page }) => {
    await page.goto('/');

    // Get initial memory usage
    const initialMemory = await page.evaluate(() => {
      if ('memory' in performance) {
        return (performance as unknown as { memory: PerformanceMemory }).memory;
      }
      return null;
    });

    // Navigate through different pages
    const pages = ['/', '/dashboard', '/members', '/events'];

    for (const route of pages) {
      try {
        await page.goto(route);
        await page.waitForLoadState('domcontentloaded');
        await page.waitForTimeout(1000);
      } catch {
        // Some routes might not exist
        console.log(`Route ${route} not accessible`);
      }
    }

    // Check final memory usage
    const finalMemory = await page.evaluate(() => {
      if ('memory' in performance) {
        return (performance as unknown as { memory: PerformanceMemory }).memory;
      }
      return null;
    });

    if (initialMemory && finalMemory) {
      const memoryIncrease =
        finalMemory.usedJSHeapSize - initialMemory.usedJSHeapSize;
      console.log(
        `Memory increase: ${(memoryIncrease / 1024 / 1024).toFixed(2)} MB`
      );

      // Memory increase should be reasonable (< 50MB)
      expect(memoryIncrease).toBeLessThan(50 * 1024 * 1024);
    }
  });

  test('should render efficiently with animations', async ({ page }) => {
    await page.goto('/');

    // Look for animated elements
    const animatedElements = page.locator(
      '[class*="animate"], [class*="transition"], [style*="transition"]'
    );
    const count = await animatedElements.count();

    if (count > 0) {
      console.log(`Found ${count} potentially animated elements`);

      // Test interaction with animated elements
      const startTime = Date.now();

      for (let i = 0; i < Math.min(count, 5); i++) {
        const element = animatedElements.nth(i);

        if (await element.isVisible()) {
          try {
            await element.hover();
            await page.waitForTimeout(100);
          } catch {
            // Some elements might not be hoverable
          }
        }
      }

      const interactionTime = Date.now() - startTime;

      // Animations should not significantly impact performance
      expect(interactionTime).toBeLessThan(2000);

      console.log(`Animation interaction time: ${interactionTime}ms`);
    }
  });

  test('should have good image optimization', async ({ page }) => {
    const imageRequests: ImageRequest[] = [];

    page.on('response', async response => {
      if (
        response.url().match(/\.(jpg|jpeg|png|gif|webp|svg)$/i) &&
        response.status() === 200
      ) {
        try {
          const buffer = await response.body();
          const url = response.url();
          imageRequests.push({
            url,
            size: buffer.length,
            format: url.split('.').pop() || 'unknown',
          });
        } catch {
          // Ignore errors for images we can't access
        }
      }
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    if (imageRequests.length > 0) {
      const totalImageSize = imageRequests.reduce(
        (sum, img) => sum + img.size,
        0
      );
      const averageImageSize = totalImageSize / imageRequests.length;
      const largestImage = Math.max(...imageRequests.map(img => img.size));

      console.log(`Total images: ${imageRequests.length}`);
      console.log(`Total image size: ${(totalImageSize / 1024).toFixed(2)} KB`);
      console.log(
        `Average image size: ${(averageImageSize / 1024).toFixed(2)} KB`
      );
      console.log(`Largest image: ${(largestImage / 1024).toFixed(2)} KB`);

      // Check for modern image formats
      const modernFormats = imageRequests.filter(
        img =>
          img.format &&
          (img.format.includes('webp') || img.format.includes('avif'))
      );

      console.log(
        `Modern format images: ${modernFormats.length}/${imageRequests.length}`
      );

      // Images should be reasonably sized
      expect(averageImageSize).toBeLessThan(200 * 1024); // 200KB average
      expect(largestImage).toBeLessThan(1024 * 1024); // 1MB max
    }
  });
});
