const API_BASE_URL = (process.env.REACT_APP_API_URL || "").replace(/\/$/, "");

export const BOOKING_HOTEL_RATES = {
  Standard: 0,
  Deluxe: 1000,
  Luxury: 2500,
};

export const BOOKING_CAB_DAILY_RATE = 1200;
export const BOOKING_GST_RATE = 0.05;

function roundCurrency(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateCheckoutPricing({
  pricePerPerson = 0,
  durationDays = 1,
  numTravelers = 1,
  hotelTier = "Standard",
  cabAddon = false,
}) {
  const travelers = Math.max(1, Number(numTravelers) || 1);
  const days = Math.max(1, Number(durationDays) || 1);
  const basePackageTotal = roundCurrency(pricePerPerson * travelers);
  const hotelUpgradeCost = roundCurrency(
    (BOOKING_HOTEL_RATES[hotelTier] ?? 0) * days * travelers
  );
  const cabAddonCost = roundCurrency(
    (cabAddon ? BOOKING_CAB_DAILY_RATE : 0) * days
  );
  const subtotal = roundCurrency(
    basePackageTotal + hotelUpgradeCost + cabAddonCost
  );

  let groupDiscountRate = 0;
  if (travelers >= 7) groupDiscountRate = 0.15;
  else if (travelers >= 4) groupDiscountRate = 0.1;

  const groupDiscountAmount = roundCurrency(subtotal * groupDiscountRate);
  const taxableAmount = roundCurrency(subtotal - groupDiscountAmount);
  const gstAmount = roundCurrency(taxableAmount * BOOKING_GST_RATE);
  const grandTotal = roundCurrency(taxableAmount + gstAmount);

  return {
    basePackageTotal,
    hotelUpgradeCost,
    cabAddonCost,
    subtotal,
    groupDiscountRate,
    groupDiscountAmount,
    gstAmount,
    grandTotal,
  };
}

export async function createBooking(payload, token) {
  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}/api/bookings`, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Booking failed (${response.status})`);
  }
  return data;
}

export async function fetchBookingByReference(reference) {
  const response = await fetch(
    `${API_BASE_URL}/api/bookings/${encodeURIComponent(reference)}`
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Booking not found (${response.status})`);
  }
  return data;
}

export async function fetchMyBookings(token, type = "all") {
  const query = type && type !== "all" ? `?type=${encodeURIComponent(type)}` : "";
  const response = await fetch(`${API_BASE_URL}/api/bookings${query}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Failed to load bookings (${response.status})`);
  }
  return data;
}

export async function cancelBooking(referenceOrId, token, payload = {}) {
  const response = await fetch(
    `${API_BASE_URL}/api/bookings/${encodeURIComponent(referenceOrId)}/cancel`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    }
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Cancellation failed (${response.status})`);
  }
  return data;
}

export async function payBooking(referenceOrId, token) {
  const response = await fetch(
    `${API_BASE_URL}/api/bookings/${encodeURIComponent(referenceOrId)}/pay`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    }
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Payment failed (${response.status})`);
  }
  return data;
}
