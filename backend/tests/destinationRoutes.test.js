import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../src/app.js';

let server;
let baseUrl;

async function request(path) {
  const response = await fetch(`${baseUrl}${path}`);
  const body = await response.json();
  return { status: response.status, body };
}

describe('Destination REST API endpoints', () => {
  before(async () => {
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it('GET /api/destinations returns destinations list', async () => {
    const { status, body } = await request('/api/destinations');
    assert.equal(status, 200);
    assert.ok(Array.isArray(body.destinations));
    assert.ok(body.destinations.length > 0);
    assert.equal(body.count, body.destinations.length);
  });

  it('GET /api/destinations supports q, budget, duration, season, and sort filters', async () => {
    const { status, body } = await request(
      '/api/destinations?q=goa&budget=budget&duration=short&season=Winter&sort=price_asc'
    );
    assert.equal(status, 200);
    assert.ok(Array.isArray(body.destinations));
  });

  it('GET /api/destinations/:id validates id and returns destination or 404', async () => {
    const invalid = await request('/api/destinations/abc');
    assert.equal(invalid.status, 400);

    const ok = await request('/api/destinations/1');
    assert.equal(ok.status, 200);
    assert.equal(ok.body.destination.destination_id, 1);

    const missing = await request('/api/destinations/999999');
    assert.equal(missing.status, 404);
  });
});
