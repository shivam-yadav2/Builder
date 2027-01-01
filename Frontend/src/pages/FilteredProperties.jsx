import { useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import ListingGrid from "@/components/common/ListingGrid";
import { useListings } from "@/hooks/useListings";
import { usePageMeta } from "@/hooks/usePageMeta";
import Layout from "@/layout/Layout";
import { matchesFilters, readFilters } from "@/lib/filters";
import { formatINR } from "@/lib/price";
import FootContact from "@/myComponents/home/FootContact";

const FilteredProperties = () => {
  const { search } = useLocation();
  const { listings, status, retry } = useListings();
  const filters = useMemo(() => readFilters(search), [search]);
  const matches = useMemo(
    () => listings.filter((listing) => matchesFilters(listing, filters)),
    [listings, filters]
  );

  const title = filters.intent === "rent" ? "Properties for Rent" : "Properties for Sale";
  usePageMeta(title);

  const chips = [
    filters.type,
    filters.use,
    filters.location && `in ${filters.location}`,
    filters.area && `about ${filters.area} sq ft`,
    filters.budget && `up to ${formatINR(filters.budget)}`,
  ].filter(Boolean);

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-center text-3xl font-semibold text-gray-800 lg:text-4xl">{title}</h1>
        {chips.length > 0 && (
          <ul aria-label="Your filters" className="mt-4 flex flex-wrap justify-center gap-2">
            {chips.map((chip) => (
              <li
                key={chip}
                className="rounded-full bg-emerald-50 px-3 py-1 text-sm capitalize text-emerald-800"
              >
                {chip}
              </li>
            ))}
          </ul>
        )}
        <ListingGrid
          listings={matches}
          status={status}
          retry={retry}
          emptyMessage="No property matches all of your choices right now."
        />
        <p className="text-center">
          <Link to="/property" className="font-semibold text-emerald-800 underline">
            See all properties
          </Link>
        </p>
      </div>
      <FootContact />
    </Layout>
  );
};

export default FilteredProperties;
