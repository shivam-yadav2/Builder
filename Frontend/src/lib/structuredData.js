import { mediaUrl } from "./media";
import { getPrice } from "./price";

// Facts in the format Google reads, which can add phone, address and price to
// search results.
export const businessData = (business, siteUrl) => ({
  "@context": "https://schema.org",
  "@type": "GeneralContractor",
  name: business.name,
  telephone: business.phone || undefined,
  email: business.email || undefined,
  url: siteUrl || undefined,
  hasMap: business.mapLink || undefined,
  address: business.address && {
    "@type": "PostalAddress",
    streetAddress: business.address,
    addressRegion: business.region,
    addressCountry: "IN",
  },
  sameAs: ["facebook", "instagram", "youtube", "twitter", "linkedin"]
    .map((key) => business[key])
    .filter(Boolean),
});

export const listingData = (property) => {
  const { total } = getPrice(property);
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: property.title,
    description: property.description || undefined,
    datePosted: property.createdAt,
    image: (property.images || []).map(mediaUrl),
    offers: total
      ? {
          "@type": "Offer",
          price: total,
          priceCurrency: "INR",
          availability: `https://schema.org/${property.status === "Available" ? "InStock" : "SoldOut"}`,
        }
      : undefined,
  };
};
