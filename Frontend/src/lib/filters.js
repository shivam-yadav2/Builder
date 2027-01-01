import { getPrice } from "./price.js";

const AREA_TOLERANCE = 0.2;
const INTENTS = { buy: ["sale", "buy", "both"], rent: ["rent", "both"] };

const positive = (value) => (Number(value) > 0 ? Number(value) : null);

export const readFilters = (search) => {
  const params = new URLSearchParams(search);
  return {
    intent: params.get("intent") === "rent" ? "rent" : "buy",
    type: (params.get("type") || "").toLowerCase(),
    use: (params.get("propertyType") || "").toLowerCase(),
    location: (params.get("location") || "").trim().toLowerCase(),
    budget: positive(params.get("budget")),
    area: positive(params.get("area")),
  };
};

// A listing must match every filter the visitor filled in.
export const matchesFilters = (listing, filters) => {
  if (!INTENTS[filters.intent].includes(listing.propertyType)) return false;
  if (filters.type && listing.type?.toLowerCase() !== filters.type) return false;
  // "residencial" is how older records spell it.
  if (filters.use && listing.propertyFor?.replace("residencial", "residential") !== filters.use) {
    return false;
  }
  if (filters.location) {
    const place = [
      listing.location,
      listing.locality,
      listing.city,
      listing.state,
      listing.fullAddress,
    ]
      .join(" ")
      .toLowerCase();
    if (!place.includes(filters.location)) return false;
  }
  if (filters.budget && getPrice(listing).total > filters.budget) return false;
  if (filters.area) {
    const gap = Math.abs(Number(listing.landArea) - filters.area);
    if (gap > filters.area * AREA_TOLERANCE) return false;
  }
  return true;
};
