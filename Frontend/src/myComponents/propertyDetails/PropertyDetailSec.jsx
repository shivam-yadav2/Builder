import { formatFullINR, getPrice, intentLabel } from "@/lib/price";
import DetailRows from "./DetailRows";

const PropertyDetailSec = ({ property }) => {
  const { total, perSqft } = getPrice(property);
  const parking = property.parkingSlots ?? (property.park ? "Yes" : "No");

  const rows = [
    ["Price", total ? formatFullINR(total) : "On request"],
    ["Price per sq ft", perSqft && formatFullINR(perSqft)],
    ["Plot size", property.landArea && `${property.landArea} sq ft`],
    ["Available for", intentLabel(property.propertyType)],
    ["Status", property.status],
    ...(property.type === "Home"
      ? [
          ["Carpet area", property.carpetArea && `${property.carpetArea} sq ft`],
          ["Rooms", property.rooms],
          ["Bedrooms", property.bedrooms],
          ["Bathrooms", property.bathrooms],
          ["Kitchen", property.kitchen],
          ["Floors", property.floor],
          ["Parking", parking],
          ["Year built", property.buildYear],
        ]
      : []),
  ];

  return (
    <section className="mt-4 rounded-2xl border border-gray-300 p-4 sm:p-6">
      <h2 className="pb-4 text-xl font-semibold sm:text-2xl">Property Details</h2>
      <DetailRows rows={rows} />
    </section>
  );
};

export default PropertyDetailSec;
