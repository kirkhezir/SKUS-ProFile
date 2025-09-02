#!/usr/bin/env node
/**
 * Phase 3.1 Integration Testing - Frontend Validation Script
 * Comprehensive testing of frontend build, functionality, and API integration
 */

const { chromium } = require('playwright');
const fs = require('fs').promises;
const path = require('path');

class FrontendIntegrationTester {
  constructor() {
    this.baseUrl = 'http://localhost:3000';
    this.apiUrl = 'http://localhost:8000/api/v1';
    this.testResults = [];
    this.browser = null;
    this.page = null;
  }

  logTest(testName, status, details = '') {
    const result = {
      test: testName,
      status,
      details,
      timestamp: new Date().toISOString(),
    };
    this.testResults.push(result);

    const emoji = status === 'PASS' ? '✅' : status === 'FAIL' ? '❌' : '⚠️';
    console.log(`${emoji} ${testName}: ${status}`);
    if (details) {
      console.log(`   ${details}`);
    }
  }

  async setup() {
    try {
      this.browser = await chromium.launch({ headless: true });
      this.page = await this.browser.newPage();

      // Set viewport for consistent testing
      await this.page.setViewportSize({ width: 1280, height: 720 });

      this.logTest('Browser Setup', 'PASS', 'Playwright browser initialized');
    } catch (error) {
      this.logTest('Browser Setup', 'FAIL', `Error: ${error.message}`);
      throw error;
    }
  }

  async teardown() {
    if (this.browser) {
      await this.browser.close();
      this.logTest('Browser Teardown', 'PASS', 'Browser closed successfully');
    }
  }

  async testFrontendAccessibility() {
    try {
      const response = await this.page.goto(this.baseUrl, {
        waitUntil: 'networkidle',
        timeout: 30000,
      });

      if (response.status() === 200) {
        this.logTest(
          'Frontend Accessibility',
          'PASS',
          'Frontend server accessible'
        );

        // Test if React app loads
        await this.page.waitForSelector('#root', { timeout: 10000 });
        this.logTest(
          'React App Mount',
          'PASS',
          'React app mounted successfully'
        );

        // Check for error boundaries
        const errorElements = await this.page.$$(
          '[data-testid="error-boundary"]'
        );
        if (errorElements.length === 0) {
          this.logTest(
            'Error Boundary Check',
            'PASS',
            'No error boundaries triggered'
          );
        } else {
          this.logTest(
            'Error Boundary Check',
            'FAIL',
            'Error boundary detected'
          );
        }
      } else {
        this.logTest(
          'Frontend Accessibility',
          'FAIL',
          `Status: ${response.status()}`
        );
      }
    } catch (error) {
      this.logTest('Frontend Accessibility', 'FAIL', `Error: ${error.message}`);
    }
  }

  async testNavigationFlow() {
    try {
      // Test main navigation elements
      const navElements = await this.page.$$('nav a, [role="navigation"] a');
      if (navElements.length > 0) {
        this.logTest(
          'Navigation Elements',
          'PASS',
          `Found ${navElements.length} navigation links`
        );

        // Test routing (if using React Router)
        const currentUrl = this.page.url();

        // Click first navigation link if available
        if (navElements.length > 0) {
          await navElements[0].click();
          await this.page.waitForTimeout(1000);

          const newUrl = this.page.url();
          if (newUrl !== currentUrl) {
            this.logTest('Client-side Routing', 'PASS', 'Navigation working');
          } else {
            this.logTest(
              'Client-side Routing',
              'WARN',
              'URL unchanged after navigation'
            );
          }
        }
      } else {
        this.logTest(
          'Navigation Elements',
          'WARN',
          'No navigation elements found'
        );
      }
    } catch (error) {
      this.logTest('Navigation Flow', 'FAIL', `Error: ${error.message}`);
    }
  }

  async testAuthenticationUI() {
    try {
      // Navigate to login page
      await this.page.goto(`${this.baseUrl}/login`, {
        waitUntil: 'networkidle',
        timeout: 10000,
      });

      // Look for login form elements
      const emailInput = await this.page.$(
        'input[type="email"], input[name="email"], input[name="username"]'
      );
      const passwordInput = await this.page.$(
        'input[type="password"], input[name="password"]'
      );
      const submitButton = await this.page.$(
        'button[type="submit"], input[type="submit"]'
      );

      if (emailInput && passwordInput && submitButton) {
        this.logTest(
          'Login Form Elements',
          'PASS',
          'All form elements present'
        );

        // Test form interaction
        await emailInput.fill('admin@example.com');
        await passwordInput.fill('password123');

        this.logTest('Form Input', 'PASS', 'Form inputs functional');

        // Note: We don't submit to avoid side effects
      } else {
        this.logTest('Login Form Elements', 'FAIL', 'Missing form elements');
      }
    } catch (error) {
      this.logTest('Authentication UI', 'FAIL', `Error: ${error.message}`);
    }
  }

  async testAPIIntegration() {
    try {
      // Test if frontend can communicate with backend
      const apiHealthResponse = await fetch(`${this.apiUrl}/../health`);

      if (apiHealthResponse.ok) {
        this.logTest(
          'Backend Connection',
          'PASS',
          'Backend API accessible from test environment'
        );

        // Check if frontend makes API calls
        const apiCalls = [];

        this.page.on('request', request => {
          if (request.url().includes('/api/')) {
            apiCalls.push(request.url());
          }
        });

        // Navigate to a page that should make API calls
        await this.page.goto(this.baseUrl, { waitUntil: 'networkidle' });
        await this.page.waitForTimeout(2000);

        if (apiCalls.length > 0) {
          this.logTest(
            'Frontend API Calls',
            'PASS',
            `${apiCalls.length} API calls detected`
          );
        } else {
          this.logTest('Frontend API Calls', 'WARN', 'No API calls detected');
        }
      } else {
        this.logTest(
          'Backend Connection',
          'FAIL',
          `Backend status: ${apiHealthResponse.status}`
        );
      }
    } catch (error) {
      this.logTest('API Integration', 'FAIL', `Error: ${error.message}`);
    }
  }

  async testResponsiveDesign() {
    try {
      const viewports = [
        { width: 1920, height: 1080, name: 'Desktop' },
        { width: 768, height: 1024, name: 'Tablet' },
        { width: 375, height: 667, name: 'Mobile' },
      ];

      for (const viewport of viewports) {
        await this.page.setViewportSize({
          width: viewport.width,
          height: viewport.height,
        });
        await this.page.goto(this.baseUrl, { waitUntil: 'networkidle' });

        // Check if content is visible and properly laid out
        const bodyRect = await this.page.evaluate(() => {
          const body = document.body;
          return {
            width: body.scrollWidth,
            height: body.scrollHeight,
            overflow: body.scrollWidth > window.innerWidth,
          };
        });

        if (!bodyRect.overflow) {
          this.logTest(
            `Responsive - ${viewport.name}`,
            'PASS',
            'No horizontal overflow'
          );
        } else {
          this.logTest(
            `Responsive - ${viewport.name}`,
            'WARN',
            'Horizontal overflow detected'
          );
        }
      }
    } catch (error) {
      this.logTest('Responsive Design', 'FAIL', `Error: ${error.message}`);
    }
  }

  async testPerformance() {
    try {
      // Measure page load performance
      const startTime = Date.now();
      await this.page.goto(this.baseUrl, { waitUntil: 'networkidle' });
      const loadTime = Date.now() - startTime;

      if (loadTime < 3000) {
        this.logTest(
          'Page Load Performance',
          'PASS',
          `Load time: ${loadTime}ms`
        );
      } else if (loadTime < 5000) {
        this.logTest(
          'Page Load Performance',
          'WARN',
          `Load time: ${loadTime}ms (slow)`
        );
      } else {
        this.logTest(
          'Page Load Performance',
          'FAIL',
          `Load time: ${loadTime}ms (too slow)`
        );
      }

      // Check for console errors
      const consoleLogs = [];
      this.page.on('console', msg => {
        if (msg.type() === 'error') {
          consoleLogs.push(msg.text());
        }
      });

      await this.page.reload({ waitUntil: 'networkidle' });
      await this.page.waitForTimeout(2000);

      if (consoleLogs.length === 0) {
        this.logTest('Console Errors', 'PASS', 'No console errors detected');
      } else {
        this.logTest(
          'Console Errors',
          'FAIL',
          `${consoleLogs.length} console errors found`
        );
      }
    } catch (error) {
      this.logTest('Performance Testing', 'FAIL', `Error: ${error.message}`);
    }
  }

  async testAccessibility() {
    try {
      await this.page.goto(this.baseUrl, { waitUntil: 'networkidle' });

      // Basic accessibility checks
      const hasH1 = await this.page.$('h1');
      const hasSkipLink = await this.page.$(
        'a[href="#main"], a[href="#content"]'
      );
      const hasFocusableElements = await this.page.$$(
        'button, a, input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );

      if (hasH1) {
        this.logTest('Accessibility - H1', 'PASS', 'Page has H1 heading');
      } else {
        this.logTest('Accessibility - H1', 'WARN', 'No H1 heading found');
      }

      if (hasSkipLink) {
        this.logTest('Accessibility - Skip Link', 'PASS', 'Skip link present');
      } else {
        this.logTest('Accessibility - Skip Link', 'WARN', 'No skip link found');
      }

      if (hasFocusableElements.length > 0) {
        this.logTest(
          'Accessibility - Focus',
          'PASS',
          `${hasFocusableElements.length} focusable elements`
        );
      } else {
        this.logTest(
          'Accessibility - Focus',
          'WARN',
          'No focusable elements found'
        );
      }
    } catch (error) {
      this.logTest('Accessibility Testing', 'FAIL', `Error: ${error.message}`);
    }
  }

  async runAllTests() {
    console.log('🚀 Starting Phase 3.1 Frontend Integration Tests');
    console.log('=' + '='.repeat(59));

    await this.setup();

    try {
      await this.testFrontendAccessibility();
      await this.testNavigationFlow();
      await this.testAuthenticationUI();
      await this.testAPIIntegration();
      await this.testResponsiveDesign();
      await this.testPerformance();
      await this.testAccessibility();
    } finally {
      await this.teardown();
    }

    // Summary
    console.log('\n' + '=' + '='.repeat(59));
    console.log('📊 Test Results Summary');
    console.log('=' + '='.repeat(59));

    const passed = this.testResults.filter(r => r.status === 'PASS').length;
    const failed = this.testResults.filter(r => r.status === 'FAIL').length;
    const warnings = this.testResults.filter(r => r.status === 'WARN').length;

    console.log(`✅ Passed: ${passed}`);
    console.log(`❌ Failed: ${failed}`);
    console.log(`⚠️ Warnings: ${warnings}`);
    console.log(
      `📈 Success Rate: ${((passed / (passed + failed)) * 100).toFixed(1)}%`
    );

    // Save detailed results
    await fs.writeFile(
      path.join(__dirname, 'frontend_integration_results.json'),
      JSON.stringify(this.testResults, null, 2)
    );

    console.log(
      '\n📄 Detailed results saved to: frontend_integration_results.json'
    );

    return failed === 0;
  }
}

async function main() {
  console.log('Phase 3.1 - Frontend Integration Testing');
  console.log('Ensure frontend server is running on http://localhost:3000');

  // Check if frontend server is accessible
  try {
    const response = await fetch('http://localhost:3000');
    if (!response.ok) {
      console.log(
        '❌ Frontend server not accessible. Please start the frontend first.'
      );
      process.exit(1);
    }
  } catch (error) {
    console.log(`❌ Cannot connect to frontend server: ${error.message}`);
    console.log(
      'Please ensure the frontend is running with: cd frontend && npm run dev'
    );
    process.exit(1);
  }

  const tester = new FrontendIntegrationTester();
  const success = await tester.runAllTests();

  if (success) {
    console.log(
      '\n🎉 All integration tests passed! Frontend is ready for Phase 3.1'
    );
    process.exit(0);
  } else {
    console.log(
      '\n⚠️ Some tests failed. Please review and fix issues before proceeding.'
    );
    process.exit(1);
  }
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = { FrontendIntegrationTester };
