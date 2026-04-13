/**
 * Minimal smoke-test runner (no external test framework).
 * Hits the running service on localhost:3000.
 */
const http = require('http');

const API_KEY = process.env.API_KEY || 'changeme';
const PORT = process.env.PORT || '3000';
const BASE = `http://localhost:${PORT}`;

let passed = 0;
let failed = 0;

function request(method, path, body) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const headers = {
      'x-api-key': API_KEY,
      ...(payload ? { 'Content-Type': 'application/json' } : {}),
      ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
    };

    const opts = {
      method,
      headers,
    };
    const req = http.request(`${BASE}${path}`, opts, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function assert(label, fn) {
  try {
    await fn();
    console.log(`  ✓ ${label}`);
    passed++;
  } catch (e) {
    console.error(`  ✗ ${label}: ${e.message}`);
    failed++;
  }
}

function eq(a, b, msg) {
  if (a !== b) throw new Error(msg || `Expected ${b}, got ${a}`);
}

(async () => {
  console.log('\nsheet-db-service smoke tests\n');
  const SHEET = 'test_items';
  let insertedId;

  await assert('POST /:sheet — insert row', async () => {
    const r = await request('POST', `/${SHEET}`, { name: 'Widget A', qty: 10 });
    eq(r.status, 201, `Expected 201, got ${r.status}`);
    if (!r.body.data.id) throw new Error('No id in response');
    insertedId = r.body.data.id;
  });

  await assert('GET /:sheet — list rows', async () => {
    const r = await request('GET', `/${SHEET}`);
    eq(r.status, 200, `Expected 200, got ${r.status}`);
    if (!Array.isArray(r.body.data)) throw new Error('data is not array');
  });

  await assert('GET /:sheet/:id — fetch by id', async () => {
    const r = await request('GET', `/${SHEET}/${insertedId}`);
    eq(r.status, 200, `Expected 200, got ${r.status}`);
    eq(r.body.data.id, insertedId);
  });

  await assert('PUT /:sheet/:id — update row', async () => {
    const r = await request('PUT', `/${SHEET}/${insertedId}`, { qty: 99 });
    eq(r.status, 200, `Expected 200, got ${r.status}`);
  });

  await assert('DELETE /:sheet/:id — delete row', async () => {
    const r = await request('DELETE', `/${SHEET}/${insertedId}`);
    eq(r.status, 200, `Expected 200, got ${r.status}`);
  });

  await assert('GET /:sheet/:id — 404 after delete', async () => {
    const r = await request('GET', `/${SHEET}/${insertedId}`);
    eq(r.status, 404, `Expected 404, got ${r.status}`);
  });

  await assert('Missing API key returns 401', async () => {
    const r = await new Promise((resolve, reject) => {
      const req = http.request(`${BASE}/${SHEET}`, { method: 'GET', headers: {} }, (res) => {
        let d = '';
        res.on('data', (c) => (d += c));
        res.on('end', () => resolve({ status: res.statusCode }));
      });
      req.on('error', reject);
      req.end();
    });
    eq(r.status, 401, `Expected 401, got ${r.status}`);
  });

  console.log(`\nResults: ${passed} passed, ${failed} failed\n`);
  process.exit(failed > 0 ? 1 : 0);
})();
