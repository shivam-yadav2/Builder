import { useMemo } from "react";
import { Search, X } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import ListingGrid from "@/components/common/ListingGrid";
import { useListings } from "@/hooks/useListings";
import { usePageMeta } from "@/hooks/usePageMeta";
import Layout from "@/layout/Layout";
import { matchesFilters, readFilters } from "@/lib/filters";
import { formatINR } from "@/lib/price";
import ContactSection from "@/myComponents/home/ContactSection";

const CHOICES = [
  {
    name: "intent",
    label: "Sale or rent",
    options: [
      ["", "All"],
      ["buy", "For sale"],
      ["rent", "For rent"],
    ],
  },
  {
    name: "type",
    label: "House or land",
    options: [
      ["", "All"],
      ["home", "Houses"],
      ["land", "Land"],
    ],
  },
];

// The filters live in the address, so a search can be shared or bookmarked.
const Properties = () => {
  const [params, setParams] = useSearchParams();
  const { listings, status, retry } = useListings();
  const filters = useMemo(() => readFilters(params), [params]);
  const matches = useMemo(
    () => listings.filter((listing) => matchesFilters(listing, filters)),
    [listings, filters]
  );
  usePageMeta({ page: "property" });

  const setFilter = (name, value) =>
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (value) next.set(name, value);
        else next.delete(name);
        return next;
      },
      { replace: true }
    );

  const extras = [
    ["area", filters.area && `About ${filters.area} sq ft`],
    ["budget", filters.budget && `Up to ${formatINR(filters.budget)}`],
  ].filter(([, label]) => label);

  return (
    <Layout>
      <div className="container mx-auto pb-8">
        <div className="space-y-3 px-4 pt-6 sm:px-6">
          <h1 className="text-2xl font-bold sm:text-3xl">Properties</h1>
          <label className="relative block">
            <span className="sr-only">Search by area, city or name</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-gray-600" />
            <input
              type="search"
              value={params.get("location") || ""}
              onChange={(event) => setFilter("location", event.target.value)}
              placeholder="Search area, city or name"
              className="h-12 w-full rounded-xl border-2 border-gray-200 pl-10 pr-3 text-base placeholder:text-gray-600 focus:border-emerald-700 focus:outline-none"
            />
          </label>
          <div className="flex flex-wrap gap-3">
            {CHOICES.map(({ name, label, options }) => (
              <div
                key={name}
                role="group"
                aria-label={label}
                className="flex rounded-xl bg-gray-100 p-1"
              >
                {options.map(([value, text]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={filters[name] === value}
                    onClick={() => setFilter(name, value)}
                    className={`min-h-10 rounded-lg px-3 text-sm font-medium ${
                      filters[name] === value
                        ? "bg-white text-emerald-800 shadow-sm"
                        : "text-gray-700"
                    }`}
                  >
                    {text}
                  </button>
                ))}
              </div>
            ))}
            {extras.map(([name, label]) => (
              <button
                key={name}
                type="button"
                onClick={() => setFilter(name, "")}
                aria-label={`Remove filter: ${label}`}
                className="flex min-h-10 items-center gap-1 rounded-xl bg-emerald-50 px-3 text-sm font-medium text-emerald-800"
              >
                {label} <X className="size-4" />
              </button>
            ))}
          </div>
          {status === "ready" && (
            <p role="status" className="text-sm text-gray-600">
              {matches.length} {matches.length === 1 ? "property" : "properties"}
            </p>
          )}
        </div>
        <ListingGrid
          listings={matches}
          status={status}
          retry={retry}
          emptyMessage="No property matches all of your choices. Try removing a filter, or send us your requirement below."
        />
      </div>
      <ContactSection />
    </Layout>
  );
};

export default Properties;
