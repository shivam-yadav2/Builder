import { useState } from "react";
import { Loader2 } from "lucide-react";
import PropertyCard from "@/utils/PropertyCard";

const PAGE_SIZE = 12;

// Shows listings with clear loading, error and empty states.
const ListingGrid = ({ listings, status, retry, emptyMessage = "No properties available" }) => {
  const [visible, setVisible] = useState(PAGE_SIZE);

  if (status === "loading" && !listings.length) {
    return (
      <p role="status" className="flex items-center justify-center gap-2 py-16 text-gray-600">
        <Loader2 className="size-6 animate-spin" /> Loading properties...
      </p>
    );
  }
  if (status === "error") {
    return (
      <div role="alert" className="py-16 text-center text-gray-700">
        <p>We could not load the properties.</p>
        <button
          type="button"
          onClick={retry}
          className="mt-3 font-semibold text-emerald-700 underline"
        >
          Try again
        </button>
      </div>
    );
  }
  if (!listings.length) {
    return <p className="py-16 text-center text-gray-600">{emptyMessage}</p>;
  }
  return (
    <>
      <div className="grid grid-cols-1 gap-6 p-6 sm:grid-cols-2 lg:grid-cols-3">
        {listings.slice(0, visible).map((listing) => (
          <PropertyCard key={listing._id} property={listing} />
        ))}
      </div>
      {listings.length > visible && (
        <div className="pb-8 text-center">
          <button
            type="button"
            onClick={() => setVisible((count) => count + PAGE_SIZE)}
            className="rounded-xl border-2 border-[#004e2e] px-6 py-3 font-semibold text-[#004e2e] hover:bg-emerald-50"
          >
            Show more properties
          </button>
        </div>
      )}
    </>
  );
};

export default ListingGrid;
