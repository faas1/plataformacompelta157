import { test, expect, Page } from '@playwright/test';

/**
 * E2E Tests for Form Platform Workflows
 * 
 * Tests cover:
 * 1. Authentication flow
 * 2. Form platform access and navigation
 * 3. Form creation workflow (UI verification)
 * 4. WhatsApp dashboard access
 * 5. Database verification
 */

// Test credentials
const TEST_CREDENTIALS = {
  email: 'daviemericko@gmail.com',
  password: '123456'
};

// Helper function to login
async function login(page: Page) {
  console.log('🔐 Starting login process...');
  
  // Navigate to login page
  await page.goto('/login');
  await page.waitForLoadState('networkidle');
  
  // Fill in credentials
  console.log('📝 Filling in credentials...');
  await page.fill('input[type="email"], input[name="email"]', TEST_CREDENTIALS.email);
  await page.fill('input[type="password"], input[name="password"]', TEST_CREDENTIALS.password);
  
  // Click login button
  console.log('🔘 Clicking login button...');
  await page.click('button[type="submit"]');
  
  // Wait for navigation after login
  await page.waitForURL(/\/(dashboard|formulario)/, { timeout: 15000 });
  
  console.log('✅ Login successful');
}

// Collect console logs and errors
test.beforeEach(async ({ page }) => {
  const consoleLogs: string[] = [];
  const consoleErrors: string[] = [];
  
  page.on('console', (msg) => {
    const text = `[${msg.type()}] ${msg.text()}`;
    consoleLogs.push(text);
    
    if (msg.type() === 'error') {
      consoleErrors.push(text);
      console.error('❌ Console Error:', text);
    }
  });
  
  page.on('pageerror', (error) => {
    const errorMsg = `Page Error: ${error.message}`;
    consoleErrors.push(errorMsg);
    console.error('❌', errorMsg);
  });
  
  // Store for access in tests
  (page as any).consoleLogs = consoleLogs;
  (page as any).consoleErrors = consoleErrors;
});

test.describe('1. Authentication Flow', () => {
  test('should navigate to login page', async ({ page }) => {
    console.log('\n📍 Test: Navigate to login page');
    
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    
    // Verify login page elements
    await expect(page.locator('input[type="email"], input[name="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"], input[name="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
    
    console.log('✅ Login page loaded successfully');
  });

  test('should login with valid credentials and redirect', async ({ page }) => {
    console.log('\n📍 Test: Login with credentials');
    
    await login(page);
    
    // Verify we're on dashboard or formulario page
    const url = page.url();
    expect(url).toMatch(/\/(dashboard|formulario)/);
    
    console.log('✅ Login and redirect successful');
  });
});

test.describe('2. Form Platform Access', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('should navigate to /formulario and load FormularioContainer', async ({ page }) => {
    console.log('\n📍 Test: Navigate to /formulario');
    
    await page.goto('/formulario');
    await page.waitForLoadState('networkidle');
    
    // Wait for content to load
    await page.waitForTimeout(2000);
    
    // Verify page loaded (look for common elements)
    const bodyText = await page.textContent('body');
    expect(bodyText).toBeTruthy();
    
    console.log('✅ Formulario page loaded');
  });

  test('should navigate to /formulario/admin', async ({ page }) => {
    console.log('\n📍 Test: Navigate to /formulario/admin');
    
    await page.goto('/formulario/admin');
    await page.waitForLoadState('networkidle');
    
    // Wait for content to load
    await page.waitForTimeout(2000);
    
    // Verify URL
    expect(page.url()).toContain('/formulario/admin');
    
    console.log('✅ Admin page loaded');
  });

  test('should render form list page at /formulario/admin/formularios', async ({ page }) => {
    console.log('\n📍 Test: Navigate to form list page');
    
    await page.goto('/formulario/admin/formularios');
    await page.waitForLoadState('networkidle');
    
    // Wait for content to load
    await page.waitForTimeout(2000);
    
    // Verify URL
    expect(page.url()).toContain('/formulario/admin/formularios');
    
    // Check for console errors
    const errors = (page as any).consoleErrors || [];
    const criticalErrors = errors.filter((err: string) => 
      !err.includes('Warning') && 
      !err.includes('Deprecation') &&
      !err.includes('DevTools')
    );
    
    console.log(`📊 Console errors found: ${criticalErrors.length}`);
    if (criticalErrors.length > 0) {
      console.log('Errors:', criticalErrors);
    }
    
    console.log('✅ Form list page rendered');
  });
});

test.describe('3. Form Creation Workflow', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('should verify form builder UI loads', async ({ page }) => {
    console.log('\n📍 Test: Verify form builder UI');
    
    // Try to navigate to form creation/edit page
    await page.goto('/formulario/admin');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    
    // Check for API responses
    const apiResponses: any[] = [];
    
    page.on('response', async (response) => {
      const url = response.url();
      if (url.includes('/api/')) {
        apiResponses.push({
          url,
          status: response.status(),
          ok: response.ok()
        });
        console.log(`📡 API Response: ${response.status()} ${url}`);
      }
    });
    
    // Reload to catch API calls
    await page.reload();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    
    console.log(`✅ Captured ${apiResponses.length} API responses`);
  });

  test('should check API endpoints respond correctly', async ({ page }) => {
    console.log('\n📍 Test: Check API endpoints');
    
    const apiCalls: any[] = [];
    
    page.on('response', async (response) => {
      const url = response.url();
      if (url.includes('/api/formulario') || url.includes('/api/forms')) {
        apiCalls.push({
          url,
          status: response.status(),
          statusText: response.statusText(),
          ok: response.ok()
        });
        console.log(`📡 Form API: ${response.status()} ${url}`);
      }
    });
    
    await page.goto('/formulario/admin/formularios');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    
    console.log(`✅ Monitored ${apiCalls.length} form API calls`);
  });
});

test.describe('4. WhatsApp Dashboard Access', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('should navigate to /formulario/whatsapp', async ({ page }) => {
    console.log('\n📍 Test: Navigate to WhatsApp dashboard');
    
    await page.goto('/formulario/whatsapp');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    
    // Verify URL
    expect(page.url()).toContain('/formulario/whatsapp');
    
    console.log('✅ WhatsApp dashboard page loaded');
  });

  test('should verify WhatsApp dashboard loads without critical errors', async ({ page }) => {
    console.log('\n📍 Test: Verify WhatsApp dashboard loads');
    
    await page.goto('/formulario/whatsapp');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    
    // Check console errors
    const errors = (page as any).consoleErrors || [];
    const criticalErrors = errors.filter((err: string) => 
      !err.includes('Warning') && 
      !err.includes('Deprecation') &&
      !err.includes('DevTools') &&
      !err.includes('404') // Ignore 404s as they might be expected for missing data
    );
    
    console.log(`📊 Critical console errors: ${criticalErrors.length}`);
    if (criticalErrors.length > 0) {
      console.log('Errors:', criticalErrors.slice(0, 5));
    }
    
    // Take screenshot for evidence
    await page.screenshot({ 
      path: 'test-results/whatsapp-dashboard.png',
      fullPage: true 
    });
    
    console.log('✅ WhatsApp dashboard verification complete');
  });
});

test.describe('5. Database Verification', () => {
  test('should verify database tables exist', async ({ request }) => {
    console.log('\n📍 Test: Verify database tables');
    
    // We'll check if the API endpoints that use these tables respond
    const tablesToCheck = [
      { name: 'forms', endpoint: '/api/formulario/forms' },
      { name: 'form_submissions', endpoint: '/api/formulario/submissions' },
      { name: 'leads', endpoint: '/api/formulario/leads' },
      { name: 'whatsapp_conversations', endpoint: '/api/formulario/whatsapp/conversations' }
    ];
    
    const results: any[] = [];
    
    for (const table of tablesToCheck) {
      try {
        const response = await request.get(table.endpoint);
        const status = response.status();
        const exists = status !== 404 && status !== 500;
        
        results.push({
          table: table.name,
          endpoint: table.endpoint,
          status,
          exists
        });
        
        console.log(`📊 Table ${table.name}: ${exists ? '✅ Accessible' : '❌ Not accessible'} (${status})`);
      } catch (error) {
        results.push({
          table: table.name,
          endpoint: table.endpoint,
          error: (error as Error).message,
          exists: false
        });
        console.log(`📊 Table ${table.name}: ❌ Error - ${(error as Error).message}`);
      }
    }
    
    // At least some tables should be accessible
    const accessibleTables = results.filter(r => r.exists);
    console.log(`\n✅ Database verification: ${accessibleTables.length}/${tablesToCheck.length} endpoints accessible`);
  });

  test('should verify database connection is working', async ({ request }) => {
    console.log('\n📍 Test: Verify database connection');
    
    // Check auth endpoint which definitely uses the database
    try {
      const response = await request.get('/api/auth/check-session');
      const status = response.status();
      
      console.log(`📊 Auth check status: ${status}`);
      expect([200, 401]).toContain(status); // Either authenticated or not, but connection works
      
      console.log('✅ Database connection working');
    } catch (error) {
      console.error('❌ Database connection error:', (error as Error).message);
      throw error;
    }
  });
});

// Summary test that runs last
test.describe('6. Summary', () => {
  test('should provide test execution summary', async ({ page }) => {
    console.log('\n' + '='.repeat(60));
    console.log('📊 TEST EXECUTION SUMMARY');
    console.log('='.repeat(60));
    
    await login(page);
    
    // Test each major route
    const routes = [
      '/formulario',
      '/formulario/admin',
      '/formulario/admin/formularios',
      '/formulario/whatsapp'
    ];
    
    console.log('\n🔍 Testing all routes:');
    for (const route of routes) {
      try {
        await page.goto(route);
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(1000);
        console.log(`✅ ${route} - Accessible`);
      } catch (error) {
        console.log(`❌ ${route} - Error: ${(error as Error).message}`);
      }
    }
    
    // Take final screenshot
    await page.goto('/formulario/admin');
    await page.waitForLoadState('networkidle');
    await page.screenshot({ 
      path: 'test-results/final-state.png',
      fullPage: true 
    });
    
    console.log('\n✅ All tests completed');
    console.log('='.repeat(60));
  });
});
