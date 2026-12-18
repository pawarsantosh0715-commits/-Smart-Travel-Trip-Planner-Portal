import { describe, it, before, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Admin from '../src/models/Admin.js';
import { requireRole } from '../src/middleware/authMiddleware.js';

let server;
let baseUrl;

const originalFindOne = User.findOne;
const originalCreate = User.create;
const originalFindById = User.findById;
const originalAdminFindOne = Admin.findOne;
const originalAdminCreate = Admin.create;
const originalAdminFindById = Admin.findById;

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const body = await response.json();
  return { status: response.status, body };
}

describe('Auth & Password Security REST API (Day 5)', () => {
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
    User.findOne = originalFindOne;
    User.create = originalCreate;
    User.findById = originalFindById;
    Admin.findOne = originalAdminFindOne;
    Admin.create = originalAdminCreate;
    Admin.findById = originalAdminFindById;
  });

  it('POST /api/auth/register hashes password with bcrypt and stores admin in Admin collection', async () => {
    const adminId = new mongoose.Types.ObjectId().toString();
    let savedPayload;
    let userCreateCalled = false;

    User.findOne = () => ({ lean: async () => null });
    Admin.findOne = () => ({ lean: async () => null });
    User.create = async () => {
      userCreateCalled = true;
    };
    Admin.create = async (payload) => {
      savedPayload = payload;
      return {
        toObject: () => ({
          _id: adminId,
          ...payload,
          createdAt: new Date().toISOString(),
        }),
      };
    };

    const { status, body } = await request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        fullName: 'Jash Narola',
        email: 'Jash@Example.com',
        password: 'strongPassword123',
        phone: '9876543210',
        role: 'admin',
      }),
    });

    assert.equal(status, 201);
    assert.equal(userCreateCalled, false);
    assert.ok(body.token);
    assert.equal(body.user.email, 'jash@example.com');
    assert.equal(body.user.role, 'admin');
    assert.equal(body.user.passwordHash, undefined);
    assert.notEqual(savedPayload.passwordHash, 'strongPassword123');
    assert.equal(
      await bcrypt.compare('strongPassword123', savedPayload.passwordHash),
      true
    );
  });

  it('POST /api/auth/register rejects duplicate email (409) and invalid inputs (400)', async () => {
    User.findOne = () => ({
      lean: async () => ({ _id: '1', email: 'existing@example.com' }),
    });
    Admin.findOne = () => ({ lean: async () => null });

    const conflict = await request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        fullName: 'Existing User',
        email: 'existing@example.com',
        password: 'password123',
      }),
    });
    assert.equal(conflict.status, 409);

    const invalidPayloads = [
      { fullName: 'A', email: 'a@b.com', password: 'password123' },
      { fullName: 'Valid Name', email: 'bad-email', password: 'password123' },
      { fullName: 'Valid Name', email: 'valid@example.com', password: '123' },
      {
        fullName: 'Valid Name',
        email: 'valid@example.com',
        password: 'password123',
        phone: '1234567890123456',
      },
    ];

    for (const payload of invalidPayloads) {
      const { status, body } = await request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      assert.equal(status, 400);
      assert.ok(body.message);
    }
  });

  it('POST /api/auth/login verifies bcrypt hash and rejects wrong credentials', async () => {
    const userId = new mongoose.Types.ObjectId().toString();
    const passwordHash = await bcrypt.hash('secretPass99', 10);

    User.findOne = () => ({
      lean: async () => ({
        _id: userId,
        fullName: 'Traveler One',
        email: 'traveler@example.com',
        passwordHash,
        role: 'customer',
      }),
    });
    Admin.findOne = () => ({ lean: async () => null });

    const okRes = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'traveler@example.com',
        password: 'secretPass99',
      }),
    });
    assert.equal(okRes.status, 200);
    assert.ok(okRes.body.token);
    assert.equal(okRes.body.user.email, 'traveler@example.com');
    assert.equal(okRes.body.user.passwordHash, undefined);

    const wrongRole = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'traveler@example.com',
        password: 'secretPass99',
        role: 'admin',
      }),
    });
    assert.equal(wrongRole.status, 403);

    const wrongPass = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'traveler@example.com',
        password: 'wrongPassword',
      }),
    });
    assert.equal(wrongPass.status, 401);

    User.findOne = () => ({ lean: async () => null });
    Admin.findOne = () => ({ lean: async () => null });
    const unknownEmail = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'nobody@example.com',
        password: 'secretPass99',
      }),
    });
    assert.equal(unknownEmail.status, 401);
  });

  it('GET /api/auth/verify and /api/auth/me enforce Bearer JWT verification', async () => {
    const missingToken = await request('/api/auth/verify');
    assert.equal(missingToken.status, 401);

    const invalidToken = await request('/api/auth/me', {
      headers: { Authorization: 'Bearer invalid.jwt.token' },
    });
    assert.equal(invalidToken.status, 401);

    const userId = new mongoose.Types.ObjectId().toString();
    const passwordHash = await bcrypt.hash('myPass123', 10);

    User.findOne = () => ({
      lean: async () => ({
        _id: userId,
        fullName: 'Verified User',
        email: 'verified@example.com',
        passwordHash,
        role: 'customer',
      }),
    });
    Admin.findOne = () => ({ lean: async () => null });

    const loginRes = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'verified@example.com',
        password: 'myPass123',
      }),
    });
    const token = loginRes.body.token;

    const verifyRes = await request('/api/auth/verify', {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(verifyRes.status, 200);
    assert.equal(verifyRes.body.valid, true);
    assert.equal(verifyRes.body.user.userId, userId);

    User.findById = () => ({
      select: () => ({
        lean: async () => ({
          _id: userId,
          fullName: 'Verified User',
          email: 'verified@example.com',
          role: 'customer',
        }),
      }),
    });

    const meRes = await request('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.user.email, 'verified@example.com');
  });

  it('requireRole middleware blocks unauthorized roles with 403', () => {
    const guard = requireRole('admin');
    let statusCalled;
    let nextCalled = false;

    guard(
      { user: { role: 'customer' } },
      {
        status(code) {
          statusCalled = code;
          return { json: () => {} };
        },
      },
      () => {
        nextCalled = true;
      }
    );
    assert.equal(statusCalled, 403);
    assert.equal(nextCalled, false);

    guard(
      { user: { role: 'admin' } },
      { status: () => ({ json: () => {} }) },
      () => {
        nextCalled = true;
      }
    );
    assert.equal(nextCalled, true);
  });
});
