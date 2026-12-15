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

describe('Destination Search & Filter REST API endpoints', () => {
  before(async () => {
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it('GET /api/destinations returns all destinations by default', async () => {
    const { status, body } = await request('/api/destinations');
    assert.equal(status, 200);
    assert.equal(body.count, body.destinations.length);
    assert.ok(body.count > 0);
    assert.ok(body.destinations[0].featured_package);
  });

  it('GET /api/destinations supports text search via q', async () => {
    const { status, body } = await request('/api/destinations?q=goa');
    assert.equal(status, 200);
    assert.equal(body.count, 1);
    assert.equal(body.destinations[0].name, 'Goa Coastal Escape');
  });

  it('GET /api/destinations filters by budget tier, duration tier, and season', async () => {
    const budgetRes = await request('/api/destinations?budget=budget');
    assert.equal(budgetRes.status, 200);
    assert.ok(budgetRes.body.count > 0);
    for (const dest of budgetRes.body.destinations) {
      assert.ok(dest.packages.every((pkg) => pkg.price_per_person <= 500));
    }

    const durationRes = await request('/api/destinations?duration=long');
    assert.equal(durationRes.status, 200);
    assert.ok(durationRes.body.count > 0);
    for (const dest of durationRes.body.destinations) {
      assert.ok(dest.packages.every((pkg) => pkg.duration_days >= 7));
    }

    const seasonRes = await request('/api/destinations?season=Monsoon');
    assert.equal(seasonRes.status, 200);
    assert.ok(seasonRes.body.count > 0);
    for (const dest of seasonRes.body.destinations) {
      const matchesSeason =
        dest.seasons.includes('Monsoon') ||
        dest.best_time_to_visit.toLowerCase().includes('monsoon');
      assert.ok(matchesSeason);
    }
  });

  it('GET /api/destinations combines q, budget, duration, and season filters', async () => {
    const { status, body } = await request(
      '/api/destinations?q=india&budget=mid&duration=medium&season=Winter'
    );
    assert.equal(status, 200);
    assert.ok(body.count >= 2);
    for (const dest of body.destinations) {
      assert.equal(dest.country, 'India');
      assert.ok(
        dest.packages.every(
          (pkg) =>
            pkg.price_per_person > 500 &&
            pkg.price_per_person <= 1200 &&
            pkg.duration_days >= 4 &&
            pkg.duration_days <= 6
        )
      );
    }
  });

  it('GET /api/destinations/:id returns a destination or 400/404', async () => {
    const valid = await request('/api/destinations/1');
    assert.equal(valid.status, 200);
    assert.equal(valid.body.destination.destination_id, 1);

    const invalid = await request('/api/destinations/abc');
    assert.equal(invalid.status, 400);

    const missing = await request('/api/destinations/9999');
    assert.equal(missing.status, 404);
  });
});
