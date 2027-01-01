import { formatINR, getPrice, intentLabel } from "./price.js";

// The title and description Google shows when nobody has written their own.
export const autoListingSeo = (listing) => {
  const place = [listing.location, listing.city].filter(Boolean).join(", ");
  const { total } = getPrice(listing);
  const facts = [
    listing.type !== "Land" && listing.bedrooms && `${listing.bedrooms} bedrooms`,
    listing.landArea && `${listing.landArea} sq ft`,
    total && formatINR(total),
  ].filter(Boolean);
  const intro = `${listing.title} for ${intentLabel(listing.propertyType).toLowerCase()} in ${place}. ${facts.join(", ")}.`;
  return {
    title: [listing.title, place].filter(Boolean).join(" in "),
    description: `${intro} ${listing.description || ""}`.trim().slice(0, 155),
  };
};
