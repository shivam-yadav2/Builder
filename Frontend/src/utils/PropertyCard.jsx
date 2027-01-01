import { Bath, Bed, CookingPot, MapPin, Square, Star } from "lucide-react";
import { Link } from "react-router-dom";
import Media from "@/components/common/Media";
import { Card, CardContent } from "@/components/ui/card";
import { formatFullINR, formatINR, getPrice, intentLabel } from "@/lib/price";

const Fact = ({ icon: Icon, label, value }) => (
  <div className="flex flex-col items-center space-y-1">
    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100">
      <Icon className="h-4 w-4 text-emerald-700" />
    </div>
    <span className="text-lg font-bold text-white">{value ?? "—"}</span>
    <span className="text-xs text-gray-100">{label}</span>
  </div>
);

const PropertyCard = ({ property }) => {
  const { total, perSqft } = getPrice(property);

  return (
    <Link
      to={`/property-details/${property.type}/${property._id}`}
      className="group block rounded-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-400"
    >
      <Card className="h-full gap-0 overflow-hidden rounded-lg border-0 bg-white py-0 shadow-xl transition-shadow duration-300 group-hover:shadow-2xl">
        <div className="relative aspect-[4/3] overflow-hidden">
          <Media
            path={property.images?.[0]}
            alt={property.title}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-x-2 top-2 flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full bg-[#004e2e] px-3 py-1 uppercase text-white">
              For {intentLabel(property.propertyType)}
            </span>
            {property.city && (
              <span className="rounded-full bg-gray-800 px-3 py-1 capitalize text-white">
                {property.city}
              </span>
            )}
            {property.isFeatured && (
              <span className="flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-amber-950">
                <Star className="h-3 w-3 fill-current" /> Featured
              </span>
            )}
          </div>
        </div>

        <CardContent className="p-4">
          <p className="flex items-center gap-1 text-sm text-gray-600">
            <MapPin className="h-4 w-4 shrink-0" /> {property.location}
          </p>
          <div className="mt-2 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-lg font-semibold text-gray-900">{property.title}</h3>
              <p className="flex items-center gap-1 text-sm text-gray-600">
                <Square className="h-4 w-4" /> {property.landArea} sq ft
              </p>
            </div>
            <p className="whitespace-nowrap text-right text-lg font-bold text-gray-900">
              {formatINR(total)}
              {perSqft && (
                <span className="block text-xs font-normal text-gray-600">
                  {formatFullINR(perSqft)} per sq ft
                </span>
              )}
            </p>
          </div>

          {property.type === "Home" && property.bedrooms > 0 && (
            <div className="mt-4 grid grid-cols-3 gap-4 rounded-lg bg-[#004e2e] p-3 text-center">
              <Fact icon={Bed} label="Bedrooms" value={property.bedrooms} />
              <Fact icon={Bath} label="Bathrooms" value={property.bathrooms} />
              <Fact icon={CookingPot} label="Kitchen" value={property.kitchen} />
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
};

export default PropertyCard;
