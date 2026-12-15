import { Router } from 'express';
import { DESTINATIONS } from '../data/destinationsData.js';

const router = Router();

const BUDGET_TIERS = {
  budget: { min: 0, max: 500 },
  mid: { min: 500, max: 1200 },
  luxury: { min: 1200, max: Number.POSITIVE_INFINITY },
};

const DURATION_TIERS = {
  short: { min: 1, max: 3 },
  medium: { min: 4, max: 6 },
  long: { min: 7, max: Number.POSITIVE_INFINITY },
};

function parseOptionalNumber(value) {
  if (value === undefined || value === null || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

function matchesBudget(pkg, { budget, minBudget, maxBudget }) {
  const price = Number(pkg.price_per_person);
  if (budget && budget !== 'all') {
    const tier = BUDGET_TIERS[budget.toLowerCase()];
    if (!tier) return true;
    if (budget.toLowerCase() === 'budget' && price > tier.max) return false;
    if (budget.toLowerCase() === 'mid' && (price <= 500 || price > tier.max)) return false;
    if (budget.toLowerCase() === 'luxury' && price <= 1200) return false;
  }
  if (minBudget !== null && price < minBudget) return false;
  if (maxBudget !== null && price > maxBudget) return false;
  return true;
}

function matchesDuration(pkg, { duration, minDays, maxDays }) {
  const days = Number(pkg.duration_days);
  if (duration && duration !== 'all') {
    const tier = DURATION_TIERS[duration.toLowerCase()];
    if (tier && (days < tier.min || days > tier.max)) return false;
  }
  if (minDays !== null && days < minDays) return false;
  if (maxDays !== null && days > maxDays) return false;
  return true;
}

function formatDestinationResult(destination, matchingPackages) {
  const prices = matchingPackages.map((p) => p.price_per_person);
  const durations = matchingPackages.map((p) => p.duration_days);
  const featured = [...matchingPackages].sort(
    (a, b) => a.price_per_person - b.price_per_person
  )[0];

  return {
    destination_id: destination.destination_id,
    name: destination.name,
    city: destination.city,
    country: destination.country,
    category: destination.category,
    description: destination.description,
    best_time_to_visit: destination.best_time_to_visit,
    seasons: destination.seasons,
    image_url: destination.image_url,
    starting_price: Math.min(...prices),
    min_duration_days: Math.min(...durations),
    max_duration_days: Math.max(...durations),
    package_count: matchingPackages.length,
    featured_package: featured,
    packages: matchingPackages,
  };
}

/**
 * GET /api/destinations
 * Search and filter destinations by text query, budget, duration, season, and category.
 */
router.get('/', (req, res) => {
  const q = String(req.query.q ?? req.query.search ?? '').trim().toLowerCase();
  const budget = String(req.query.budget ?? 'all').trim().toLowerCase();
  const duration = String(req.query.duration ?? 'all').trim().toLowerCase();
  const season = String(req.query.season ?? 'all').trim();
  const category = String(req.query.category ?? 'all').trim();
  const sort = String(req.query.sort ?? 'recommended').trim().toLowerCase();

  const minBudget = parseOptionalNumber(req.query.minBudget);
  const maxBudget = parseOptionalNumber(req.query.maxBudget);
  const minDays = parseOptionalNumber(req.query.minDays);
  const maxDays = parseOptionalNumber(req.query.maxDays);

  const filtered = [];

  for (const dest of DESTINATIONS) {
    if (category && category.toLowerCase() !== 'all') {
      if (dest.category.toLowerCase() !== category.toLowerCase()) continue;
    }

    if (season && season.toLowerCase() !== 'all') {
      const seasonLower = season.toLowerCase();
      const hasSeason =
        dest.seasons.some((s) => s.toLowerCase() === seasonLower) ||
        dest.best_time_to_visit.toLowerCase().includes(seasonLower);
      if (!hasSeason) continue;
    }

    const availablePackages = dest.packages.filter((pkg) => pkg.is_available);

    if (q) {
      const destText = [
        dest.name,
        dest.city,
        dest.country,
        dest.category,
        dest.description,
        dest.best_time_to_visit,
      ]
        .join(' ')
        .toLowerCase();
      const packageMatch = availablePackages.some((pkg) =>
        `${pkg.title} ${pkg.description}`.toLowerCase().includes(q)
      );
      if (!destText.includes(q) && !packageMatch) continue;
    }

    const matchingPackages = availablePackages.filter(
      (pkg) =>
        matchesBudget(pkg, { budget, minBudget, maxBudget }) &&
        matchesDuration(pkg, { duration, minDays, maxDays })
    );

    if (matchingPackages.length === 0) continue;

    filtered.push(formatDestinationResult(dest, matchingPackages));
  }

  if (sort === 'price_asc') {
    filtered.sort((a, b) => a.starting_price - b.starting_price);
  } else if (sort === 'price_desc') {
    filtered.sort((a, b) => b.starting_price - a.starting_price);
  } else if (sort === 'duration_asc') {
    filtered.sort((a, b) => a.min_duration_days - b.min_duration_days);
  } else if (sort === 'duration_desc') {
    filtered.sort((a, b) => b.max_duration_days - a.max_duration_days);
  }

  res.json({
    count: filtered.length,
    filters: { q, budget, duration, season, category, sort },
    destinations: filtered,
  });
});

/**
 * GET /api/destinations/:id
 * Fetch a single destination and all of its available packages.
 */
router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: 'Invalid destination id' });
  }

  const destination = DESTINATIONS.find((d) => d.destination_id === id);
  if (!destination) {
    return res.status(404).json({ message: 'Destination not found' });
  }

  const available = destination.packages.filter((p) => p.is_available);
  return res.json({
    destination: formatDestinationResult(destination, available),
  });
});

export default router;
