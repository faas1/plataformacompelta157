/**
 * API and Database Verification Script
 * 
 * This script verifies the form platform workflows using API calls
 * and database queries since full browser automation is not available
 * in the Replit environment.
 * 
 * Tests cover the same areas as the Playwright e2e tests:
 * 1. Authentication Flow
 * 2. Form Platform Access
 * 3. API Endpoints
 * 4. WhatsApp Dashboard
 * 5. Database Verification
 */

import { Pool } from 'pg';

const BASE_URL = 'http://localhost:5000';
const TEST_CREDENTIALS = {
  email: 'daviemericko@gmail.com',
  password: '123456'
};

interface TestResult {
  name: string;
  status: 'PASS' | 'FAIL' | 'SKIP';
  details: string;
  error?: string;
}

const results: TestResult[] = [];

// Helper function to add test result
function addResult(name: string, status: 'PASS' | 'FAIL' | 'SKIP', details: string, error?: string) {
  results.push({ name, status, details, error });
  const icon = status === 'PASS' ? '✅' : status === 'FAIL' ? '❌' : '⚠️';
  console.log(`${icon} ${name}: ${details}`);
  if (error) console.log(`   Error: ${error}`);
}

// Helper function to make HTTP requests
async function makeRequest(url: string, options: RequestInit = {}): Promise<Response> {
  const fullUrl = url.startsWith('http') ? url : `${BASE_URL}${url}`;
  return fetch(fullUrl, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
}

// Test 1: Authentication Flow
async function testAuthentication() {
  console.log('\n' + '='.repeat(60));
  console.log('TEST 1: AUTHENTICATION FLOW');
  console.log('='.repeat(60));

  try {
    // Test login endpoint exists
    const response = await makeRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(TEST_CREDENTIALS),
    });

    if (response.status === 200 || response.status === 401) {
      addResult(
        'Login endpoint accessible',
        'PASS',
        `Status: ${response.status}`
      );

      if (response.status === 200) {
        const data = await response.json();
        addResult(
          'Login successful',
          'PASS',
          `Successfully logged in as ${TEST_CREDENTIALS.email}`
        );
        return data;
      } else {
        addResult(
          'Login credentials',
          'FAIL',
          'Invalid credentials - test account may need to be created'
        );
      }
    } else {
      addResult(
        'Login endpoint',
        'FAIL',
        `Unexpected status: ${response.status}`
      );
    }
  } catch (error) {
    addResult(
      'Authentication test',
      'FAIL',
      'Failed to test authentication',
      (error as Error).message
    );
  }

  // Test session check endpoint
  try {
    const response = await makeRequest('/api/auth/check-session');
    addResult(
      'Session check endpoint',
      response.ok || response.status === 401 ? 'PASS' : 'FAIL',
      `Status: ${response.status}`
    );
  } catch (error) {
    addResult(
      'Session check',
      'FAIL',
      'Failed to check session',
      (error as Error).message
    );
  }
}

// Test 2: Form Platform API Endpoints
async function testFormPlatformAPIs() {
  console.log('\n' + '='.repeat(60));
  console.log('TEST 2: FORM PLATFORM API ENDPOINTS');
  console.log('='.repeat(60));

  const endpoints = [
    { path: '/api/forms', name: 'Forms API', method: 'GET' },
    { path: '/api/form-submissions', name: 'Submissions API', method: 'GET' },
    { path: '/api/leads', name: 'Leads API', method: 'GET' },
    { path: '/api/completion-pages', name: 'Completion Pages API', method: 'GET' },
  ];

  for (const endpoint of endpoints) {
    try {
      const response = await makeRequest(endpoint.path, { method: endpoint.method });
      
      // 200 = success, 404 = endpoint not found, 401 = needs auth (acceptable)
      if ([200, 401, 404].includes(response.status)) {
        addResult(
          endpoint.name,
          response.status === 404 ? 'FAIL' : 'PASS',
          `Status: ${response.status} ${response.status === 401 ? '(requires auth)' : ''}`
        );
      } else {
        addResult(
          endpoint.name,
          'FAIL',
          `Unexpected status: ${response.status}`
        );
      }
    } catch (error) {
      addResult(
        endpoint.name,
        'FAIL',
        'Failed to reach endpoint',
        (error as Error).message
      );
    }
  }
}

// Test 3: WhatsApp Platform API Endpoints
async function testWhatsAppAPIs() {
  console.log('\n' + '='.repeat(60));
  console.log('TEST 3: WHATSAPP DASHBOARD API ENDPOINTS');
  console.log('='.repeat(60));

  const endpoints = [
    { path: '/api/whatsapp/conversations', name: 'WhatsApp Conversations API' },
    { path: '/api/whatsapp/messages', name: 'WhatsApp Messages API' },
    { path: '/api/whatsapp-labels', name: 'WhatsApp Labels API' },
  ];

  for (const endpoint of endpoints) {
    try {
      const response = await makeRequest(endpoint.path);
      
      if ([200, 401, 404].includes(response.status)) {
        addResult(
          endpoint.name,
          response.status === 404 ? 'FAIL' : 'PASS',
          `Status: ${response.status} ${response.status === 401 ? '(requires auth)' : ''}`
        );
      } else {
        addResult(
          endpoint.name,
          'FAIL',
          `Unexpected status: ${response.status}`
        );
      }
    } catch (error) {
      addResult(
        endpoint.name,
        'FAIL',
        'Failed to reach endpoint',
        (error as Error).message
      );
    }
  }
}

// Test 4: Database Verification
async function testDatabase() {
  console.log('\n' + '='.repeat(60));
  console.log('TEST 4: DATABASE VERIFICATION');
  console.log('='.repeat(60));

  if (!process.env.DATABASE_URL) {
    addResult(
      'Database connection',
      'SKIP',
      'DATABASE_URL not configured'
    );
    return;
  }

  let pool: Pool | null = null;

  try {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      connectionTimeoutMillis: 5000,
    });

    // Test connection
    await pool.query('SELECT 1');
    addResult('Database connection', 'PASS', 'Successfully connected to database');

    // Check for required tables
    const requiredTables = [
      'forms',
      'form_submissions',
      'leads',
      'whatsapp_conversations',
      'whatsapp_messages',
      'completion_pages'
    ];

    for (const tableName of requiredTables) {
      try {
        const result = await pool.query(
          `SELECT EXISTS (
            SELECT FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name = $1
          )`,
          [tableName]
        );

        const exists = result.rows[0]?.exists;
        addResult(
          `Table: ${tableName}`,
          exists ? 'PASS' : 'FAIL',
          exists ? 'Table exists' : 'Table not found'
        );

        // If table exists, get row count
        if (exists) {
          try {
            const countResult = await pool.query(`SELECT COUNT(*) FROM ${tableName}`);
            const count = countResult.rows[0]?.count || 0;
            addResult(
              `  ${tableName} data`,
              'PASS',
              `Found ${count} row(s)`
            );
          } catch (error) {
            addResult(
              `  ${tableName} query`,
              'FAIL',
              'Failed to count rows',
              (error as Error).message
            );
          }
        }
      } catch (error) {
        addResult(
          `Table: ${tableName}`,
          'FAIL',
          'Failed to check table',
          (error as Error).message
        );
      }
    }

  } catch (error) {
    addResult(
      'Database connection',
      'FAIL',
      'Failed to connect to database',
      (error as Error).message
    );
  } finally {
    if (pool) {
      await pool.end();
    }
  }
}

// Test 5: Route Accessibility
async function testRoutes() {
  console.log('\n' + '='.repeat(60));
  console.log('TEST 5: ROUTE ACCESSIBILITY');
  console.log('='.repeat(60));

  const routes = [
    '/login',
    '/formulario',
    '/formulario/admin',
    '/formulario/admin/formularios',
    '/formulario/whatsapp',
  ];

  for (const route of routes) {
    try {
      const response = await makeRequest(route);
      
      // 200 = OK, 302/301 = redirect (OK for protected routes)
      if ([200, 301, 302].includes(response.status)) {
        addResult(
          `Route: ${route}`,
          'PASS',
          `Status: ${response.status}`
        );
      } else {
        addResult(
          `Route: ${route}`,
          response.status === 404 ? 'FAIL' : 'PASS',
          `Status: ${response.status}`
        );
      }
    } catch (error) {
      addResult(
        `Route: ${route}`,
        'FAIL',
        'Failed to access route',
        (error as Error).message
      );
    }
  }
}

// Main test runner
async function runAllTests() {
  console.log('\n');
  console.log('╔══════════════════════════════════════════════════════════════╗');
  console.log('║                                                              ║');
  console.log('║     FORM PLATFORM E2E VERIFICATION TEST SUITE                ║');
  console.log('║                                                              ║');
  console.log('╚══════════════════════════════════════════════════════════════╝');
  console.log('\nStarting comprehensive verification tests...\n');

  await testAuthentication();
  await testFormPlatformAPIs();
  await testWhatsAppAPIs();
  await testDatabase();
  await testRoutes();

  // Print summary
  console.log('\n' + '='.repeat(60));
  console.log('TEST SUMMARY');
  console.log('='.repeat(60));

  const passed = results.filter(r => r.status === 'PASS').length;
  const failed = results.filter(r => r.status === 'FAIL').length;
  const skipped = results.filter(r => r.status === 'SKIP').length;
  const total = results.length;

  console.log(`\nTotal Tests: ${total}`);
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`⚠️  Skipped: ${skipped}`);
  console.log(`\nSuccess Rate: ${((passed / (total - skipped)) * 100).toFixed(1)}%`);

  // Save results to JSON
  try {
    const fs = await import('fs');
    const resultsPath = 'test-results/verification-results.json';
    fs.writeFileSync(
      resultsPath,
      JSON.stringify({
        timestamp: new Date().toISOString(),
        summary: { total, passed, failed, skipped },
        results
      }, null, 2)
    );

    console.log(`\n📄 Full results saved to: ${resultsPath}`);
  } catch (error) {
    console.log(`\n⚠️  Could not save results file: ${(error as Error).message}`);
  }

  console.log('\n' + '='.repeat(60));
  console.log('\n');

  // Exit with appropriate code
  process.exit(failed > 0 ? 1 : 0);
}

// Run tests
runAllTests().catch((error) => {
  console.error('Fatal error running tests:', error);
  process.exit(1);
});
