// The one place that decides what a listing costs.
//   Home: unitPrice is the full asking price.
//   Land: unitPrice is the price per sq ft, so the total is unitPrice x area.
export const getPrice = (listing) => {
  const unit = Number(listing?.unitPrice) || 0;
  if (listing?.type !== "Land") {
    return { total: unit || Number(listing?.totalPrice) || 0, perSqft: null };
  }
  return { total: unit * (Number(listing?.landArea) || 0), perSqft: unit || null };
};

const trim = (number) => number.toFixed(2).replace(/\.?0+$/, "");

// Short form, such as ₹1.25 Cr, ₹85 Lakh or ₹45,000.
export const formatINR = (value) => {
  const amount = Number(value);
  if (!amount || amount < 0) return "Price on request";
  if (amount >= 1e7) return `₹${trim(amount / 1e7)} Cr`;
  if (amount >= 1e5) return `₹${trim(amount / 1e5)} Lakh`;
  return formatFullINR(amount);
};

// Every digit, such as ₹85,00,000.
export const formatFullINR = (value) => `₹${(Number(value) || 0).toLocaleString("en-IN")}`;

export const intentLabel = (propertyType) =>
  ({ sale: "Sale", buy: "Sale", rent: "Rent", both: "Sale & Rent" })[propertyType] || "Sale";
