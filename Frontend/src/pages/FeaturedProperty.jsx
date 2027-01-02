import { Link } from "react-router-dom";
import ListingGrid from "@/components/common/ListingGrid";
import { useListings } from "@/hooks/useListings";

const FeaturedProperty = () => {
  const { listings, status, retry } = useListings();
  // Listings starred by the admin come first.
  const featured = [...listings]
    .sort((a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)))
    .slice(0, 6);

  return (
    <section className="container mx-auto py-10 sm:py-15">
      <div className="flex flex-col items-center gap-3">
        <span className="text-[15px] font-semibold text-[#004e2e]">Featured Properties</span>
        <h2 className="text-3xl font-bold md:text-4xl">Recommended For You</h2>
      </div>
      <ListingGrid listings={featured} status={status} retry={retry} swipe />
      {listings.length > featured.length && (
        <p className="text-center">
          <Link to="/property" className="font-semibold text-emerald-800 underline">
            See all properties
          </Link>
        </p>
      )}
    </section>
  );
};

export default FeaturedProperty;
