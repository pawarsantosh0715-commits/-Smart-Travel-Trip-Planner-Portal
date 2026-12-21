const API_BASE_URL = (process.env.REACT_APP_API_URL || "").replace(/\/$/, "");

export const ALLOWED_MEALS = [
  "None",
  "Breakfast",
  "Lunch",
  "Dinner",
  "All Meals",
];

export const HOTEL_TIERS = [
  {
    value: "Standard",
    label: "Standard (Included)",
    badge: "Included",
    dailySurcharge: 0,
    description: "Comfortable 3-star stay with complimentary Wi-Fi.",
  },
  {
    value: "Deluxe",
    label: "Deluxe (+$50 / day / person)",
    badge: "Popular",
    dailySurcharge: 50,
    description: "4-star resort stay with pool access & scenic rooms.",
  },
  {
    value: "Luxury",
    label: "Luxury (+$120 / day / person)",
    badge: "Premium",
    dailySurcharge: 120,
    description: "5-star suite with spa credit & priority check-in.",
  },
];

export const CAB_ADDON_DAILY_RATE = 40;

const HOTEL_SURCHARGE_MAP = {
  Standard: 0,
  Deluxe: 50,
  Luxury: 120,
};

/**
 * Mirrors backend `buildItemizedBreakdown` so live cost & duration calculations
 * match server-side persistence exactly.
 */
export function calculateItineraryBreakdown({
  basePricePerPerson = 0,
  days = [],
  travelers = 1,
  hotelTier = "Standard",
  cabAddon = false,
}) {
  const safeTravelers = Math.max(1, Number(travelers) || 1);
  const totalDays = days.length;
  const basePackagePricePerPerson = Math.max(0, Number(basePricePerPerson) || 0);
  const basePackageTotal = basePackagePricePerPerson * safeTravelers;
  const hotelUpgradeCost =
    (HOTEL_SURCHARGE_MAP[hotelTier] ?? 0) * totalDays * safeTravelers;
  const cabAddonCost = cabAddon ? CAB_ADDON_DAILY_RATE * totalDays : 0;
  const addonsTotal = hotelUpgradeCost + cabAddonCost;
  const activitiesCost = days.reduce(
    (sum, day) => sum + Math.max(0, Number(day.estimatedCost) || 0),
    0
  );
  const grandTotal =
    basePackageTotal + hotelUpgradeCost + cabAddonCost + activitiesCost;

  return {
    totalDays,
    totalNights: Math.max(0, totalDays - 1),
    travelers: safeTravelers,
    basePackagePricePerPerson,
    basePackageTotal,
    hotelTier,
    hotelDailySurcharge: HOTEL_SURCHARGE_MAP[hotelTier] ?? 0,
    hotelUpgradeCost,
    cabAddon,
    cabAddonCost,
    addonsTotal,
    activitiesCost,
    grandTotal,
    perPersonTotal: Math.round((grandTotal / safeTravelers) * 100) / 100,
  };
}

export async function fetchDestinationById(id, { signal } = {}) {
  const response = await fetch(`${API_BASE_URL}/api/destinations/${id}`, {
    signal,
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || `Failed to load destination (${response.status})`);
  }
  return response.json();
}

export async function saveCustomItinerary(payload) {
  const response = await fetch(`${API_BASE_URL}/api/itineraries`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Failed to save itinerary (${response.status})`);
  }
  return data;
}
