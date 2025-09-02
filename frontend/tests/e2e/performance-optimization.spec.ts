import { test, expect } from '@playwright/test';

interface ResourceInfo {
  url: string;
  type: string;
  size: number;
  compressed: boolean;
}

interface ResourceTiming {
  url: string;
  receiveEnd: number;
  responseEnd: number;
}

interface FontRequest {
  url: string;
  size: number;
  format: string;
}

interface CacheInfo {
  url: string;
  cacheControl: string | null;
  etag: string | null;
  lastModified: string | null;
  hasCaching?: boolean;
}

interface LayoutShift extends PerformanceEntry {
  value: number;
  hadRecentInput: boolean;
}

test.describe('Performance Optimization Testing', () => {
  test('should have optimized bundle sizes', async ({ page }) => {
    // Monitor resource loading
    const resources: ResourceInfo[] = [];

    page.on('response', async response => {
      if (response.status() === 200) {
        try {
          const contentType = response.headers()['content-type'] || '';
          const url = response.url();

          if (
            url.includes('.js') ||
            url.includes('.css') ||
            contentType.includes('javascript') ||
            contentType.includes('css')
          ) {
            const buffer = await response.body();
            resources.push({
              url: url.split('/').pop() || 'unknown',
              type:
                url.includes('.js') || contentType.includes('javascript')
                  ? 'javascript'
                  : 'css',
              size: buffer.length,
              compressed: response.headers()['content-encoding'] === 'gzip',
            });
          }
        } catch {
          // Ignore errors for resources we can't access
        }
      }
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    if (resources.length > 0) {
      const jsResources = resources.filter(r => r.type === 'javascript');
      const cssResources = resources.filter(r => r.type === 'css');

      const totalJSSize = jsResources.reduce((sum, r) => sum + r.size, 0);
      const totalCSSSize = cssResources.reduce((sum, r) => sum + r.size, 0);

      console.log(`JavaScript bundles: ${jsResources.length}`);
      console.log(`CSS bundles: ${cssResources.length}`);
      console.log(`Total JS size: ${(totalJSSize / 1024).toFixed(2)} KB`);
      console.log(`Total CSS size: ${(totalCSSSize / 1024).toFixed(2)} KB`);

      // Check compression
      const compressedResources = resources.filter(r => r.compressed);
      console.log(
        `Compressed resources: ${compressedResources.length}/${resources.length}`
      );

      // Validate bundle sizes are reasonable
      expect(totalJSSize).toBeLessThan(1024 * 1024); // < 1MB JS
      expect(totalCSSSize).toBeLessThan(200 * 1024); // < 200KB CSS
      expect(jsResources.length).toBeLessThan(20); // Not too many bundles

      // Most resources should be compressed
      const compressionRatio = compressedResources.length / resources.length;
      expect(compressionRatio).toBeGreaterThan(0.7); // 70% compressed
    }
  });

  test('should load critical resources quickly', async ({ page }) => {
    const resourceTimings: ResourceTiming[] = [];

    page.on('response', response => {
      if (response.status() === 200) {
        const url = response.url();

        if (
          url.includes('.js') ||
          url.includes('.css') ||
          url.includes('.html')
        ) {
          // Note: Playwright Response doesn't have timing() method
          // Using approximate timing based on request/response lifecycle
          resourceTimings.push({
            url: url.split('/').pop() || 'unknown',
            receiveEnd: Date.now(),
            responseEnd: Date.now(),
          });
        }
      }
    });

    const startTime = Date.now();
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
    const loadTime = Date.now() - startTime;

    console.log(`DOM Content Loaded: ${loadTime}ms`);

    // Should load DOM content quickly
    expect(loadTime).toBeLessThan(3000);

    // Check individual resource timing
    resourceTimings.forEach(timing => {
      if (timing.receiveEnd > 5000) {
        // 5 seconds
        console.warn(
          `Slow resource: ${timing.url} took ${timing.receiveEnd}ms`
        );
      }
    });
  });

  test('should handle concurrent requests efficiently', async ({ page }) => {
    const requestCounts = { pending: 0, completed: 0, failed: 0 };

    page.on('request', () => {
      requestCounts.pending++;
    });

    page.on('response', response => {
      requestCounts.pending--;
      if (response.status() >= 200 && response.status() < 300) {
        requestCounts.completed++;
      } else {
        requestCounts.failed++;
      }
    });

    page.on('requestfailed', () => {
      requestCounts.pending--;
      requestCounts.failed++;
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    console.log(`Completed requests: ${requestCounts.completed}`);
    console.log(`Failed requests: ${requestCounts.failed}`);
    console.log(`Pending requests: ${requestCounts.pending}`);

    // Should have minimal failed requests
    const failureRate =
      requestCounts.failed / (requestCounts.completed + requestCounts.failed);
    expect(failureRate).toBeLessThan(0.1); // < 10% failure rate

    // Should not have many pending requests
    expect(requestCounts.pending).toBeLessThan(5);
  });

  test('should optimize font loading', async ({ page }) => {
    const fontRequests: FontRequest[] = [];

    page.on('response', async response => {
      const contentType = response.headers()['content-type'] || '';
      const url = response.url();

      if (
        contentType.includes('font') ||
        url.match(/\.(woff|woff2|ttf|otf)$/i)
      ) {
        try {
          const buffer = await response.body();
          fontRequests.push({
            url: url.split('/').pop() || 'unknown',
            size: buffer.length,
            format: url.split('.').pop() || 'unknown',
          });
        } catch {
          // Ignore errors
        }
      }
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    if (fontRequests.length > 0) {
      const totalFontSize = fontRequests.reduce((sum, f) => sum + f.size, 0);
      const modernFormats = fontRequests.filter(f => f.format === 'woff2');

      console.log(`Font files: ${fontRequests.length}`);
      console.log(`Total font size: ${(totalFontSize / 1024).toFixed(2)} KB`);
      console.log(
        `WOFF2 fonts: ${modernFormats.length}/${fontRequests.length}`
      );

      // Should use modern font formats
      const modernFormatRatio = modernFormats.length / fontRequests.length;
      expect(modernFormatRatio).toBeGreaterThan(0.5); // 50% modern formats

      // Font sizes should be reasonable
      expect(totalFontSize).toBeLessThan(500 * 1024); // < 500KB total
    }
  });

  test('should implement caching strategies', async ({ page }) => {
    const cachedResources: CacheInfo[] = [];

    page.on('response', response => {
      const cacheControl = response.headers()['cache-control'];
      const etag = response.headers()['etag'];
      const lastModified = response.headers()['last-modified'];
      const url = response.url();

      if (
        url.includes('.js') ||
        url.includes('.css') ||
        url.includes('image')
      ) {
        cachedResources.push({
          url: url.split('/').pop() || 'unknown',
          cacheControl,
          etag,
          lastModified,
          hasCaching: !!(cacheControl || etag || lastModified),
        });
      }
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    if (cachedResources.length > 0) {
      const cachableResources = cachedResources.filter(r => r.hasCaching);
      const cachingRatio = cachableResources.length / cachedResources.length;

      console.log(
        `Cachable resources: ${cachableResources.length}/${cachedResources.length}`
      );
      console.log(`Caching ratio: ${(cachingRatio * 100).toFixed(1)}%`);

      // Most static resources should have caching headers
      expect(cachingRatio).toBeGreaterThan(0.8); // 80% should be cachable
    }
  });

  test('should minimize layout shifts', async ({ page }) => {
    await page.goto('/');

    // Wait for page to stabilize
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    // Measure layout stability
    const layoutShifts = await page.evaluate(() => {
      return new Promise(resolve => {
        let totalShift = 0;

        const observer = new PerformanceObserver(list => {
          for (const entry of list.getEntries()) {
            if (entry.entryType === 'layout-shift') {
              const layoutShift = entry as LayoutShift;
              if (!layoutShift.hadRecentInput) {
                totalShift += layoutShift.value;
              }
            }
          }
        });

        observer.observe({ entryTypes: ['layout-shift'] });

        // Measure for a few seconds
        setTimeout(() => {
          observer.disconnect();
          resolve(totalShift);
        }, 3000);
      });
    });

    console.log(`Cumulative Layout Shift: ${layoutShifts}`);

    // CLS should be minimal (good is < 0.1)
    expect(layoutShifts).toBeLessThan(0.1);
  });

  test('should optimize image loading', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Check for lazy loading implementation
    const images = page.locator('img');
    const imageCount = await images.count();

    if (imageCount > 0) {
      let lazyImages = 0;
      let optimizedImages = 0;

      for (let i = 0; i < Math.min(imageCount, 10); i++) {
        const img = images.nth(i);

        const loading = await img.getAttribute('loading');
        const src = await img.getAttribute('src');

        if (loading === 'lazy') {
          lazyImages++;
        }

        if (src && (src.includes('.webp') || src.includes('.avif'))) {
          optimizedImages++;
        }
      }

      console.log(`Total images: ${imageCount}`);
      console.log(`Lazy loaded images: ${lazyImages}`);
      console.log(`Optimized format images: ${optimizedImages}`);

      // Should implement lazy loading for non-critical images
      if (imageCount > 3) {
        expect(lazyImages).toBeGreaterThan(0);
      }
    }
  });

  test('should handle large data efficiently with pagination or virtualization', async ({
    page,
  }) => {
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
      await membersLink.click();
      await page.waitForLoadState('networkidle');

      // Check for performance optimizations
      const tableRows = page.locator(
        'tbody tr, .member-item, [data-testid="member-row"]'
      );
      const rowCount = await tableRows.count();

      const pagination = page.locator(
        '.pagination, [aria-label*="pagination"], button:has-text("Next")'
      );
      const hasPagination = (await pagination.count()) > 0;

      const virtualList = page.locator(
        '[data-testid*="virtual"], .virtual-list, .react-window'
      );
      const hasVirtualization = (await virtualList.count()) > 0;

      console.log(`Table rows visible: ${rowCount}`);
      console.log(`Has pagination: ${hasPagination}`);
      console.log(`Has virtualization: ${hasVirtualization}`);

      // For large datasets, should limit rendered items
      if (rowCount > 50) {
        expect(hasPagination || hasVirtualization).toBe(true);
      }

      // Should not render hundreds of DOM elements at once
      expect(rowCount).toBeLessThan(100);
    }
  });
});
