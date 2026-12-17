import { describe, it, before, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../src/app.js';
import { clearInMemoryUsers } from '../src/controllers/authController.js';

let server;
let baseUrl;

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const body = await response.json();
  return { status: response.status, body };
}

describe('Auth & Protected Route REST API endpoints (Day 5)', () => {
  before(async () => {
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  afterEach(() => {
    clearInMemoryUsers();
  });

  it('POST /api/auth/register creates user, returns token, and rejects duplicates', async () => {
    const res = await request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        fullName: 'Aarav Sharma',
        email: 'aarav@example.com',
        password: 'password123',
      }),
    });

    assert.equal(res.status, 201);
    assert.ok(res.body.token);
    assert.equal(res.body.user.email, 'aarav@example.com');
    assert.equal(res.body.user.role, 'customer');

    const dup = await request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        fullName: 'Aarav Sharma',
        email: 'aarav@example.com',
        password: 'password123',
      }),
    });
    assert.equal(dup.status, 409);
  });

  it('POST /api/auth/login verifies credentials and GET /api/auth/me enforces Bearer token', async () => {
    await request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        fullName: 'Priya Patel',
        email: 'priya@example.com',
        password: 'secret123',
      }),
    });

    const badLogin = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'priya@example.com',
        password: 'wrongpassword',
      }),
    });
    assert.equal(badLogin.status, 401);

    const loginRes = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'priya@example.com',
        password: 'secret123',
      }),
    });
    assert.equal(loginRes.status, 200);
    assert.ok(loginRes.body.token);

    const unauth = await request('/api/auth/me');
    assert.equal(unauth.status, 401);

    const meRes = await request('/api/auth/me', {
      headers: { Authorization: `Bearer ${loginRes.body.token}` },
    });
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.user.email, 'priya@example.com');
  });

  it('GET /api/auth/admin-check enforces admin role', async () => {
    const custRes = await request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        fullName: 'Customer User',
        email: 'cust@example.com',
        password: 'password123',
      }),
    });

    const forbidden = await request('/api/auth/admin-check', {
      headers: { Authorization: `Bearer ${custRes.body.token}` },
    });
    assert.equal(forbidden.status, 403);

    const adminRes = await request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        fullName: 'Admin User',
        email: 'admin@example.com',
        password: 'password123',
        role: 'admin',
      }),
    });

    const allowed = await request('/api/auth/admin-check', {
      headers: { Authorization: `Bearer ${adminRes.body.token}` },
    });
    assert.equal(allowed.status, 200);
    assert.equal(allowed.body.ok, true);
  });
});
