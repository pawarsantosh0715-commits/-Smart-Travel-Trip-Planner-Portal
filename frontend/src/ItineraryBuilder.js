import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { fetchDestinations } from "./api/destinationsApi";
import {
  ALLOWED_MEALS,
  CAB_ADDON_DAILY_RATE,
  HOTEL_TIERS,
  calculateItineraryBreakdown,
  saveCustomItinerary,
} from "./api/itinerariesApi";
import "./ItineraryBuilder.css";

const SIGHTSEEING_PRESETS = [
  { title: "Guided City & Heritage Walk", cost: 25 },
  { title: "Local Bazaar & Culinary Trail", cost: 20 },
  { title: "Landmark & Museum Pass", cost: 30 },
  { title: "Sunset Cruise / Viewpoint Tour", cost: 45 },
  { title: "Outdoor Adventure Excursion", cost: 60 },
];

const STORAGE_KEY = "saved_custom_itineraries";

function loadSavedItineraries() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function buildDefaultDays(destination) {
  const pkg = destination?.featured_package;
  const count = Math.max(1, Math.min(Number(pkg?.duration_days) || 3, 10));
  const city = destination?.city || destination?.name || "Destination";

  return Array.from({ length: count }, (_, idx) => {
    const dayNum = idx + 1;
    if (dayNum === 1) {
      return {
        id: `day-${Date.now()}-${dayNum}`,
        dayNumber: dayNum,
        activityTitle: `Arrival in ${city} & Orientation Walk`,
        activityDescription:
          "Hotel check-in, evening neighborhood stroll, and welcome local dinner.",
        mealIncluded: "Dinner",
        stayLocation: city,
        estimatedCost: 25,
      };
    }
    if (dayNum === count) {
      return {
        id: `day-${Date.now()}-${dayNum}`,
        dayNumber: dayNum,
        activityTitle: `${city} Souvenir Market & Departure`,
        activityDescription:
          "Morning leisure sightseeing, local craft shopping, and airport transfer.",
        mealIncluded: "Breakfast",
        stayLocation: city,
        estimatedCost: 15,
      };
    }
    return {
      id: `day-${Date.now()}-${dayNum}`,
      dayNumber: dayNum,
      activityTitle: `${city} Highlights & Sightseeing Tour`,
      activityDescription:
        "Full-day guided exploration of top landmarks, scenic viewpoints, and cultural stops.",
      mealIncluded: "Breakfast",
      stayLocation: city,
      estimatedCost: 40,
    };
  });
}

function renumberDays(days) {
  return days.map((day, index) => ({
    ...day,
    dayNumber: index + 1,
  }));
}

function ItineraryBuilder() {
  const [searchParams] = useSearchParams();
  const requestedDestId = searchParams.get("destinationId") || "";
  const requestedPlanId = searchParams.get("planId") || "";

  const [destinations, setDestinations] = useState([]);
  const [selectedDestId, setSelectedDestId] = useState(requestedDestId);
  const [tripTitle, setTripTitle] = useState("Custom Trip Itinerary");
  const [travelers, setTravelers] = useState(2);
  const [hotelTier, setHotelTier] = useState("Standard");
  const [cabAddon, setCabAddon] = useState(false);
  const [notes, setNotes] = useState("");
  const [days, setDays] = useState(() => buildDefaultDays(null));

  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");
  const [savedList, setSavedList] = useState(() => loadSavedItineraries());

  // Load destinations catalog from Jash's API
  useEffect(() => {
    const controller = new AbortController();
    setLoadingCatalog(true);

    fetchDestinations({}, { signal: controller.signal })
      .then((data) => {
        const list = Array.isArray(data.destinations) ? data.destinations : [];
        setDestinations(list);
        if (list.length > 0) {
          const savedPlan = requestedPlanId
            ? loadSavedItineraries().find((p) => String(p.id) === String(requestedPlanId))
            : null;

          if (savedPlan) {
            const matchedByPlan =
              list.find(
                (d) =>
                  d.name.toLowerCase() === String(savedPlan.destinationName || "").toLowerCase() ||
                  String(d.destination_id) === String(savedPlan.destinationId)
              ) || list[0];
            setSelectedDestId(String(matchedByPlan.destination_id));
            setTripTitle(savedPlan.title || `${matchedByPlan.name} – Custom Plan`);
            setTravelers(savedPlan.travelers || 2);
            setHotelTier(savedPlan.hotelTier || "Standard");
            setCabAddon(Boolean(savedPlan.cabAddon));
            setNotes(savedPlan.notes || "");
            if (Array.isArray(savedPlan.days) && savedPlan.days.length > 0) {
              setDays(renumberDays(savedPlan.days));
            } else {
              setDays(buildDefaultDays(matchedByPlan));
            }
          } else {
            const matched =
              list.find(
                (d) => String(d.destination_id) === String(requestedDestId)
              ) || list[0];
            setSelectedDestId(String(matched.destination_id));
            setTripTitle(`${matched.name} – Custom Plan`);
            setDays(buildDefaultDays(matched));
          }
        }
        setLoadingCatalog(false);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setLoadingCatalog(false);
        }
      });

    return () => controller.abort();
  }, [requestedDestId, requestedPlanId]);

  const selectedDestination = useMemo(
    () =>
      destinations.find(
        (d) => String(d.destination_id) === String(selectedDestId)
      ) || null,
    [destinations, selectedDestId]
  );

  const basePricePerPerson = selectedDestination?.starting_price ?? 0;

  const breakdown = useMemo(
    () =>
      calculateItineraryBreakdown({
        basePricePerPerson,
        days,
        travelers,
        hotelTier,
        cabAddon,
      }),
    [basePricePerPerson, days, travelers, hotelTier, cabAddon]
  );

  const handleDestinationChange = (newId) => {
    setSelectedDestId(newId);
    const nextDest = destinations.find(
      (d) => String(d.destination_id) === String(newId)
    );
    if (nextDest) {
      setTripTitle(`${nextDest.name} – Custom Plan`);
      setDays(buildDefaultDays(nextDest));
    }
    setSaveMessage("");
    setSaveError("");
  };

  const handleDayFieldChange = (index, field, value) => {
    setDays((prev) =>
      prev.map((day, i) => (i === index ? { ...day, [field]: value } : day))
    );
  };

  const handleAddSightseeingPreset = (index, preset) => {
    setDays((prev) =>
      prev.map((day, i) => {
        if (i !== index) return day;
        const currentDesc = day.activityDescription?.trim() || "";
        const nextDesc = currentDesc
          ? `${currentDesc} • ${preset.title} (+$${preset.cost})`
          : `${preset.title} (+$${preset.cost})`;
        const nextCost = (Number(day.estimatedCost) || 0) + preset.cost;
        return {
          ...day,
          activityDescription: nextDesc,
          estimatedCost: nextCost,
        };
      })
    );
  };

  const handleAddDay = () => {
    const city = selectedDestination?.city || "Destination";
    setDays((prev) =>
      renumberDays([
        ...prev,
        {
          id: `day-${Date.now()}-${prev.length + 1}`,
          dayNumber: prev.length + 1,
          activityTitle: `${city} Custom Sightseeing Day`,
          activityDescription: "Explore local attractions at your own pace.",
          mealIncluded: "Breakfast",
          stayLocation: city,
          estimatedCost: 30,
        },
      ])
    );
  };

  const handleRemoveDay = (index) => {
    if (days.length <= 1) return;
    setDays((prev) => renumberDays(prev.filter((_, i) => i !== index)));
  };

  const handleMoveDay = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= days.length) return;
    setDays((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIndex, 0, moved);
      return renumberDays(copy);
    });
  };

  const handleSaveItinerary = async (e) => {
    e.preventDefault();
    setSaveMessage("");
    setSaveError("");

    const hasEmptyTitle = days.some((d) => !d.activityTitle.trim());
    if (hasEmptyTitle) {
      setSaveError("Every day must have a sightseeing activity title.");
      return;
    }

    setSaving(true);

    const payloadDays = days.map((d) => ({
      dayNumber: d.dayNumber,
      activityTitle: d.activityTitle.trim(),
      activityDescription: d.activityDescription?.trim() || "",
      mealIncluded: d.mealIncluded,
      stayLocation: d.stayLocation?.trim() || "",
      estimatedCost: Math.max(0, Number(d.estimatedCost) || 0),
    }));

    const mongoPackageId = selectedDestination?.featured_package?._id;

    try {
      if (mongoPackageId) {
        await saveCustomItinerary({
          packageId: mongoPackageId,
          title: tripTitle.trim() || "Custom Trip Itinerary",
          travelers,
          hotelTier,
          cabAddon,
          notes,
          days: payloadDays,
        });
      }

      const localEntry = {
        id: `plan-${Date.now()}`,
        savedAt: new Date().toISOString(),
        destinationId: selectedDestId,
        destinationName: selectedDestination?.name || "Custom Destination",
        title: tripTitle.trim() || "Custom Trip Itinerary",
        travelers,
        hotelTier,
        cabAddon,
        notes,
        days: payloadDays,
        breakdown,
      };

      const updated = [localEntry, ...savedList].slice(0, 10);
      setSavedList(updated);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setSaveMessage("Itinerary saved! Total duration and cost have been recorded.");
    } catch (err) {
      setSaveError(err.message || "Could not save itinerary.");
    } finally {
      setSaving(false);
    }
  };

  const handleLoadSaved = (saved) => {
    if (saved.destinationId) {
      setSelectedDestId(String(saved.destinationId));
    }
    setTripTitle(saved.title);
    setTravelers(saved.travelers);
    setHotelTier(saved.hotelTier);
    setCabAddon(Boolean(saved.cabAddon));
    setNotes(saved.notes || "");
    setDays(
      renumberDays(
        (saved.days || []).map((d, idx) => ({
          ...d,
          id: `loaded-${Date.now()}-${idx}`,
        }))
      )
    );
    setSaveMessage(`Loaded "${saved.title}".`);
    setSaveError("");
  };

  const handleDeleteSaved = (id) => {
    const updated = savedList.filter((item) => item.id !== id);
    setSavedList(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  return (
    <div className="builder-page">
      <section className="builder-hero">
        <div className="builder-hero-content">
          <span className="builder-tag">DAY 3 TRIP PLANNER</span>
          <h1>
            Interactive Trip
            <br />
            <span>Itinerary Builder</span>
          </h1>
          <p>
            Customize your day-by-day sightseeing activities, add or reorder
            days, and see live trip duration and itemized cost calculations.
          </p>
        </div>
      </section>

      <section className="builder-section">
        <form className="builder-layout" onSubmit={handleSaveItinerary}>
          {/* Left Column: Trip Config + Day-by-Day Planner */}
          <div className="builder-main">
            <div className="builder-card trip-settings-card">
              <div className="builder-card-header">
                <div>
                  <span className="section-tag">TRIP CONFIGURATION</span>
                  <h2>Customize Your Trip</h2>
                </div>
                <span className="duration-pill">
                  <i className="bi bi-calendar3"></i> {breakdown.totalDays}{" "}
                  {breakdown.totalDays === 1 ? "Day" : "Days"} /{" "}
                  {breakdown.totalNights}{" "}
                  {breakdown.totalNights === 1 ? "Night" : "Nights"}
                </span>
              </div>

              <div className="settings-grid">
                <div className="field-group">
                  <label htmlFor="destination-select">Destination</label>
                  <select
                    id="destination-select"
                    className="form-select"
                    disabled={loadingCatalog}
                    value={selectedDestId}
                    onChange={(e) => handleDestinationChange(e.target.value)}
                  >
                    {destinations.map((dest) => (
                      <option
                        key={dest.destination_id}
                        value={String(dest.destination_id)}
                      >
                        {dest.name} ({dest.city}, {dest.country}) – $
                        {dest.starting_price}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field-group">
                  <label htmlFor="trip-title-input">Itinerary Title</label>
                  <input
                    id="trip-title-input"
                    type="text"
                    className="form-control"
                    value={tripTitle}
                    onChange={(e) => setTripTitle(e.target.value)}
                    placeholder="My Dream Vacation"
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="travelers-input">Travelers</label>
                  <input
                    id="travelers-input"
                    type="number"
                    min="1"
                    max="20"
                    className="form-control"
                    value={travelers}
                    onChange={(e) =>
                      setTravelers(Math.max(1, Number(e.target.value) || 1))
                    }
                  />
                </div>
              </div>

              {/* Day 4: Hotel Tier Upgrades (Standard, Deluxe, Luxury) */}
              <div className="addons-section">
                <div className="addons-header">
                  <h4>
                    <i className="bi bi-building"></i> Hotel Tier Upgrade
                  </h4>
                  <span>
                    Calculated for {breakdown.totalDays}{" "}
                    {breakdown.totalDays === 1 ? "day" : "days"} ×{" "}
                    {breakdown.travelers}{" "}
                    {breakdown.travelers === 1 ? "traveler" : "travelers"}
                  </span>
                </div>

                <div
                  className="hotel-tier-grid"
                  role="radiogroup"
                  aria-label="Hotel tier upgrade"
                >
                  {HOTEL_TIERS.map((tier) => {
                    const isSelected = hotelTier === tier.value;
                    const tierTotal =
                      tier.dailySurcharge *
                      breakdown.totalDays *
                      breakdown.travelers;

                    return (
                      <button
                        type="button"
                        key={tier.value}
                        role="radio"
                        aria-checked={isSelected}
                        className={`hotel-tier-card${isSelected ? " active" : ""}`}
                        onClick={() => setHotelTier(tier.value)}
                      >
                        <div className="hotel-tier-top">
                          <strong>{tier.value}</strong>
                          <span className="tier-badge">{tier.badge}</span>
                        </div>
                        <p className="tier-desc">{tier.description}</p>
                        <div className="hotel-tier-price">
                          <span>
                            {tier.dailySurcharge === 0
                              ? "$0 / day / person"
                              : `+$${tier.dailySurcharge} / day / person`}
                          </span>
                          <strong>
                            {tierTotal === 0
                              ? "Included"
                              : `+$${tierTotal.toLocaleString("en-US")}`}
                          </strong>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Day 4: Transport / Cab Add-On Toggle */}
              <div className="addons-section">
                <label className={`cab-addon-card${cabAddon ? " active" : ""}`}>
                  <div className="cab-addon-info">
                    <div className="cab-addon-title">
                      <i className="bi bi-car-front-fill"></i>
                      <div>
                        <strong>Private Sightseeing Cab Add-On</strong>
                        <p>
                          Dedicated AC vehicle &amp; driver for daily
                          sightseeing transfers (+${CAB_ADDON_DAILY_RATE} / day)
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="cab-addon-control">
                    <span className="cab-addon-price">
                      {cabAddon
                        ? `+$${breakdown.cabAddonCost.toLocaleString("en-US")}`
                        : `+$${(CAB_ADDON_DAILY_RATE * breakdown.totalDays).toLocaleString("en-US")} (${breakdown.totalDays}d)`}
                    </span>
                    <span className="switch-control">
                      <input
                        type="checkbox"
                        role="switch"
                        aria-label="Include Private Sightseeing Cab"
                        checked={cabAddon}
                        onChange={(e) => setCabAddon(e.target.checked)}
                      />
                      <span className="switch-slider"></span>
                    </span>
                  </div>
                </label>
              </div>
            </div>

            {/* Day-by-Day Schedule */}
            <div className="days-header">
              <div>
                <span className="section-tag">DAY-BY-DAY SCHEDULE</span>
                <h2>Sightseeing Activities ({days.length} Days)</h2>
              </div>

              <button
                type="button"
                className="add-day-btn"
                onClick={handleAddDay}
              >
                <i className="bi bi-plus-lg"></i> Add Day
              </button>
            </div>

            <div className="days-list">
              {days.map((day, index) => (
                <div className="builder-card day-card" key={day.id}>
                  <div className="day-card-top">
                    <span className="day-badge">Day {day.dayNumber}</span>

                    <div className="day-actions">
                      <button
                        type="button"
                        className="icon-btn"
                        title="Move day up"
                        disabled={index === 0}
                        onClick={() => handleMoveDay(index, -1)}
                      >
                        <i className="bi bi-arrow-up"></i>
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        title="Move day down"
                        disabled={index === days.length - 1}
                        onClick={() => handleMoveDay(index, 1)}
                      >
                        <i className="bi bi-arrow-down"></i>
                      </button>
                      <button
                        type="button"
                        className="icon-btn remove-btn"
                        title="Remove day"
                        disabled={days.length <= 1}
                        onClick={() => handleRemoveDay(index)}
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </div>
                  </div>

                  <div className="day-fields-grid">
                    <div className="field-group span-2">
                      <label>Sightseeing Activity Title</label>
                      <input
                        type="text"
                        className="form-control"
                        value={day.activityTitle}
                        onChange={(e) =>
                          handleDayFieldChange(
                            index,
                            "activityTitle",
                            e.target.value
                          )
                        }
                        placeholder="e.g., Fort Aguada & Sunset Cruise"
                        required
                      />
                    </div>

                    <div className="field-group span-2">
                      <label>Sightseeing Details & Stops</label>
                      <textarea
                        rows="2"
                        className="form-control"
                        value={day.activityDescription || ""}
                        onChange={(e) =>
                          handleDayFieldChange(
                            index,
                            "activityDescription",
                            e.target.value
                          )
                        }
                        placeholder="Describe sightseeing stops, timings, or notes..."
                      />
                      <div className="preset-chips">
                        {SIGHTSEEING_PRESETS.map((preset) => (
                          <button
                            type="button"
                            key={preset.title}
                            className="preset-chip"
                            onClick={() =>
                              handleAddSightseeingPreset(index, preset)
                            }
                          >
                            + {preset.title} (${preset.cost})
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="field-group">
                      <label>Meal Included</label>
                      <select
                        className="form-select"
                        value={day.mealIncluded}
                        onChange={(e) =>
                          handleDayFieldChange(
                            index,
                            "mealIncluded",
                            e.target.value
                          )
                        }
                      >
                        {ALLOWED_MEALS.map((meal) => (
                          <option key={meal} value={meal}>
                            {meal}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="field-group">
                      <label>Stay Location</label>
                      <input
                        type="text"
                        className="form-control"
                        value={day.stayLocation || ""}
                        onChange={(e) =>
                          handleDayFieldChange(
                            index,
                            "stayLocation",
                            e.target.value
                          )
                        }
                        placeholder="City or hotel area"
                      />
                    </div>

                    <div className="field-group">
                      <label>Sightseeing Cost ($)</label>
                      <input
                        type="number"
                        min="0"
                        step="5"
                        className="form-control"
                        value={day.estimatedCost}
                        onChange={(e) =>
                          handleDayFieldChange(
                            index,
                            "estimatedCost",
                            Math.max(0, Number(e.target.value) || 0)
                          )
                        }
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="builder-card notes-card">
              <div className="field-group">
                <label htmlFor="trip-notes">Additional Trip Notes</label>
                <textarea
                  id="trip-notes"
                  rows="2"
                  className="form-control"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Dietary preferences, accessibility requests, or special occasions..."
                />
              </div>
            </div>
          </div>

          {/* Right Column: Live Duration & Cost Breakdown */}
          <aside className="builder-sidebar">
            <div className="builder-card summary-card">
              <h3>Trip Summary</h3>

              <div className="summary-stat-row">
                <div>
                  <span>Total Duration</span>
                  <strong>
                    {breakdown.totalDays}{" "}
                    {breakdown.totalDays === 1 ? "Day" : "Days"} /{" "}
                    {breakdown.totalNights}{" "}
                    {breakdown.totalNights === 1 ? "Night" : "Nights"}
                  </strong>
                </div>
                <div>
                  <span>Travelers</span>
                  <strong>
                    {breakdown.travelers}{" "}
                    {breakdown.travelers === 1 ? "Person" : "People"}
                  </strong>
                </div>
              </div>

              <div className="breakdown-list">
                <div className="breakdown-item">
                  <span>
                    Base Package (${breakdown.basePackagePricePerPerson} ×{" "}
                    {breakdown.travelers})
                  </span>
                  <strong>
                    ${breakdown.basePackageTotal.toLocaleString("en-US")}
                  </strong>
                </div>

                <div className="breakdown-item">
                  <span>
                    Hotel Upgrade ({breakdown.hotelTier}
                    {breakdown.hotelDailySurcharge > 0
                      ? ` · $${breakdown.hotelDailySurcharge} × ${breakdown.totalDays}d × ${breakdown.travelers}`
                      : ""}
                    )
                  </span>
                  <strong>
                    ${breakdown.hotelUpgradeCost.toLocaleString("en-US")}
                  </strong>
                </div>

                <div className="breakdown-item">
                  <span>
                    Cab Add-on (
                    {breakdown.cabAddon
                      ? `$${CAB_ADDON_DAILY_RATE} × ${breakdown.totalDays}d`
                      : "Off"}
                    )
                  </span>
                  <strong>
                    ${breakdown.cabAddonCost.toLocaleString("en-US")}
                  </strong>
                </div>

                <div className="breakdown-item">
                  <span>Sightseeing Activities</span>
                  <strong>
                    ${breakdown.activitiesCost.toLocaleString("en-US")}
                  </strong>
                </div>

                <div className="breakdown-item addons-subtotal">
                  <span>Hotel &amp; Cab Add-Ons Subtotal</span>
                  <strong>
                    ${breakdown.addonsTotal.toLocaleString("en-US")}
                  </strong>
                </div>
              </div>

              <div className="grand-total-box">
                <div>
                  <span>Estimated Total</span>
                  <small>
                    ${breakdown.perPersonTotal.toLocaleString("en-US")} / person
                  </small>
                </div>
                <h2>${breakdown.grandTotal.toLocaleString("en-US")}</h2>
              </div>

              {saveError && <div className="alert-msg error">{saveError}</div>}
              {saveMessage && (
                <div className="alert-msg success">{saveMessage}</div>
              )}

              <button
                type="submit"
                className="save-itinerary-btn"
                disabled={saving}
              >
                <i className="bi bi-bookmark-check"></i>{" "}
                {saving ? "Saving..." : "Save Custom Itinerary"}
              </button>

              <Link
                to={`/booking?destinationId=${encodeURIComponent(
                  selectedDestId || ""
                )}&travelers=${travelers}&hotelTier=${encodeURIComponent(
                  hotelTier
                )}&cabAddon=${cabAddon}`}
                className="save-itinerary-btn"
                style={{
                  marginTop: "10px",
                  display: "block",
                  textAlign: "center",
                  textDecoration: "none",
                  background: "#071b49",
                }}
              >
                <i className="bi bi-credit-card"></i> Proceed to Booking Checkout
              </Link>
            </div>

            {savedList.length > 0 && (
              <div className="builder-card saved-list-card">
                <h4>Saved Itineraries ({savedList.length})</h4>
                <div className="saved-items">
                  {savedList.map((item) => (
                    <div className="saved-item" key={item.id}>
                      <div className="saved-item-info">
                        <strong>{item.title}</strong>
                        <span>
                          {item.days?.length || 0} Days • $
                          {(item.breakdown?.grandTotal || 0).toLocaleString(
                            "en-US"
                          )}
                        </span>
                      </div>
                      <div className="saved-item-actions">
                        <button
                          type="button"
                          onClick={() => handleLoadSaved(item)}
                        >
                          Load
                        </button>
                        <button
                          type="button"
                          className="delete-link"
                          onClick={() => handleDeleteSaved(item.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </form>
      </section>
    </div>
  );
}

export default ItineraryBuilder;
