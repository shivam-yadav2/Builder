import ListingGrid from "@/components/common/ListingGrid";
import { useListings } from "@/hooks/useListings";
import { usePageMeta } from "@/hooks/usePageMeta";
import Layout from "@/layout/Layout";
import WhoWeAre from "@/myComponents/about/WhoWeAre";
import ContactSection from "@/myComponents/home/ContactSection";
import FootContact from "@/myComponents/home/FootContact";

const Properties = () => {
  const { listings, status, retry } = useListings();
  usePageMeta("Properties", "Homes and plots for sale and rent from RSUS B2S Builders.");

  return (
    <Layout>
      <div className="container mx-auto">
        <h1 className="px-4 pt-8 text-center text-3xl font-semibold lg:text-4xl">Our Properties</h1>
        <ListingGrid listings={listings} status={status} retry={retry} />
      </div>
      <WhoWeAre />
      <FootContact />
      <ContactSection />
    </Layout>
  );
};

export default Properties;
