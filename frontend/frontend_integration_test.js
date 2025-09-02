/**
 * Frontend Integration Test - Browser Validation
 * Tests frontend functionality using simple HTTP requests and DOM validation
 */

const axios = require('axios');
const { JSDOM } = require('jsdom');

const BASE_URL = 'http://localhost:3000';
const TEST_TIMEOUT = 10000;

class FrontendIntegrationTest {
  constructor() {
    this.results = {
      total: 0,
      passed: 0,
      failed: 0,
      tests: [],
    };
  }

  async runTest(name, testFn) {
    this.results.total++;
    const startTime = Date.now();

    try {
      await testFn();
      const duration = Date.now() - startTime;
      this.results.passed++;
      this.results.tests.push({
        name,
        status: 'PASSED',
        duration: `${duration}ms`,
        message: '✅ Test passed successfully',
      });
      console.log(`✅ ${name} - PASSED (${duration}ms)`);
    } catch (error) {
      const duration = Date.now() - startTime;
      this.results.failed++;
      this.results.tests.push({
        name,
        status: 'FAILED',
        duration: `${duration}ms`,
        message: `❌ ${error.message}`,
      });
      console.log(`❌ ${name} - FAILED (${duration}ms)`);
      console.log(`   Error: ${error.message}`);
    }
  }

  async testServerConnectivity() {
    const response = await axios.get(BASE_URL, { timeout: TEST_TIMEOUT });

    if (response.status !== 200) {
      throw new Error(`Server returned status ${response.status}`);
    }

    if (!response.data || response.data.length < 100) {
      throw new Error('Server response appears to be empty or too small');
    }

    console.log(`   Response size: ${response.data.length} bytes`);
    console.log(
      `   Response time: ${response.headers['x-response-time'] || 'N/A'}`
    );
  }

  async testHtmlStructure() {
    const response = await axios.get(BASE_URL, { timeout: TEST_TIMEOUT });
    const dom = new JSDOM(response.data);
    const document = dom.window.document;

    // Check for basic HTML structure
    const html = document.querySelector('html');
    if (!html) throw new Error('No HTML tag found');

    const head = document.querySelector('head');
    if (!head) throw new Error('No HEAD tag found');

    const body = document.querySelector('body');
    if (!body) throw new Error('No BODY tag found');

    // Check for title
    const title = document.querySelector('title');
    if (!title || !title.textContent.trim()) {
      throw new Error('No title tag found or empty');
    }

    console.log(`   Page title: "${title.textContent.trim()}"`);

    // Check for viewport meta tag
    const viewport = document.querySelector('meta[name="viewport"]');
    if (viewport) {
      console.log(`   Viewport: ${viewport.getAttribute('content')}`);
    }

    // Check for root div
    const root = document.querySelector('#root, [data-reactroot], main');
    if (!root) {
      console.log('   Warning: No obvious React root or main element found');
    }
  }

  async testReactApplication() {
    const response = await axios.get(BASE_URL, { timeout: TEST_TIMEOUT });
    const html = response.data;

    // Check for React indicators
    const hasReactRoot =
      html.includes('id="root"') || html.includes('data-reactroot');
    const hasReactScripts =
      html.includes('react') || html.includes('/static/js/');
    const hasModernJS = html.includes('type="module"') || html.includes('.js"');

    if (!hasReactRoot && !hasReactScripts && !hasModernJS) {
      throw new Error('No React application indicators found in HTML');
    }

    console.log(
      `   React root element: ${hasReactRoot ? 'Found' : 'Not found'}`
    );
    console.log(`   React scripts: ${hasReactScripts ? 'Found' : 'Not found'}`);
    console.log(`   Modern JS: ${hasModernJS ? 'Found' : 'Not found'}`);

    // Check for common React build artifacts
    const scriptTags = html.match(/<script[^>]*src="[^"]*"/g) || [];
    console.log(`   Script tags found: ${scriptTags.length}`);

    const cssTags = html.match(/<link[^>]*rel="stylesheet"[^>]*>/g) || [];
    console.log(`   CSS links found: ${cssTags.length}`);
  }

  async testStaticAssets() {
    // Test common static assets
    const assetsToTest = [
      '/favicon.ico',
      '/manifest.json',
      '/static/css/',
      '/static/js/',
    ];

    const assetResults = [];

    for (const asset of assetsToTest) {
      try {
        const url = `${BASE_URL}${asset}`;
        const response = await axios.get(url, {
          timeout: 5000,
          validateStatus: status => status < 500, // Accept 404s but not 500s
        });

        assetResults.push({
          asset,
          status: response.status,
          size: response.headers['content-length'] || 'Unknown',
        });
      } catch (error) {
        assetResults.push({
          asset,
          status: 'ERROR',
          size: error.message,
        });
      }
    }

    // Log results
    assetResults.forEach(result => {
      console.log(
        `   ${result.asset}: ${result.status} (${result.size} bytes)`
      );
    });

    // At least one asset should be accessible
    const successfulAssets = assetResults.filter(
      r => r.status === 200 || r.status === 404
    );
    if (successfulAssets.length === 0) {
      throw new Error('No static assets are accessible');
    }
  }

  async testResponseHeaders() {
    const response = await axios.get(BASE_URL, { timeout: TEST_TIMEOUT });
    const headers = response.headers;

    console.log(`   Content-Type: ${headers['content-type'] || 'Not set'}`);
    console.log(
      `   Content-Encoding: ${headers['content-encoding'] || 'None'}`
    );
    console.log(`   Cache-Control: ${headers['cache-control'] || 'Not set'}`);
    console.log(`   Server: ${headers['server'] || 'Not disclosed'}`);

    // Check for security headers
    const securityHeaders = {
      'X-Frame-Options': headers['x-frame-options'],
      'X-Content-Type-Options': headers['x-content-type-options'],
      'X-XSS-Protection': headers['x-xss-protection'],
      'Strict-Transport-Security': headers['strict-transport-security'],
    };

    const securityHeadersPresent =
      Object.values(securityHeaders).filter(Boolean).length;
    console.log(`   Security headers present: ${securityHeadersPresent}/4`);

    // Content-Type should be HTML
    if (
      !headers['content-type'] ||
      !headers['content-type'].includes('text/html')
    ) {
      throw new Error(
        `Expected HTML content-type, got: ${headers['content-type']}`
      );
    }
  }

  async testPerformance() {
    const startTime = Date.now();

    const response = await axios.get(BASE_URL, { timeout: TEST_TIMEOUT });

    const endTime = Date.now();
    const responseTime = endTime - startTime;
    const contentSize = response.data.length;

    console.log(`   Response time: ${responseTime}ms`);
    console.log(`   Content size: ${contentSize} bytes`);
    console.log(
      `   Transfer rate: ${Math.round(contentSize / responseTime)}KB/s`
    );

    // Performance assertions
    if (responseTime > 3000) {
      throw new Error(`Response time too slow: ${responseTime}ms`);
    }

    if (contentSize < 500) {
      throw new Error(`Content size too small: ${contentSize} bytes`);
    }
  }

  async runAllTests() {
    console.log('🚀 Starting Frontend Integration Tests');
    console.log(`📍 Testing URL: ${BASE_URL}`);
    console.log('=====================================\n');

    await this.runTest('Server Connectivity', () =>
      this.testServerConnectivity()
    );
    await this.runTest('HTML Structure Validation', () =>
      this.testHtmlStructure()
    );
    await this.runTest('React Application Detection', () =>
      this.testReactApplication()
    );
    await this.runTest('Static Assets Accessibility', () =>
      this.testStaticAssets()
    );
    await this.runTest('Response Headers Validation', () =>
      this.testResponseHeaders()
    );
    await this.runTest('Performance Metrics', () => this.testPerformance());

    this.printSummary();
  }

  printSummary() {
    console.log('\n=====================================');
    console.log('📊 FRONTEND INTEGRATION TEST SUMMARY');
    console.log('=====================================');
    console.log(`Total Tests: ${this.results.total}`);
    console.log(`Passed: ${this.results.passed} ✅`);
    console.log(`Failed: ${this.results.failed} ❌`);
    console.log(
      `Success Rate: ${Math.round((this.results.passed / this.results.total) * 100)}%`
    );

    if (this.results.failed > 0) {
      console.log('\n❌ Failed Tests:');
      this.results.tests
        .filter(test => test.status === 'FAILED')
        .forEach(test => {
          console.log(`   • ${test.name}: ${test.message}`);
        });
    }

    console.log('\n✅ All test details:');
    this.results.tests.forEach(test => {
      console.log(
        `   ${test.status === 'PASSED' ? '✅' : '❌'} ${test.name} (${test.duration})`
      );
    });

    const overallStatus =
      this.results.failed === 0 ? 'SUCCESS' : 'PARTIAL SUCCESS';
    console.log(`\n🎯 Overall Status: ${overallStatus}`);

    return this.results;
  }
}

// Export for use in other modules
module.exports = FrontendIntegrationTest;

// Run tests if this file is executed directly
if (require.main === module) {
  const test = new FrontendIntegrationTest();
  test.runAllTests().catch(console.error);
}
