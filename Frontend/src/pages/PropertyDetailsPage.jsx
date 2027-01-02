import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CalendarCheck, CircleCheckBig, Loader2, LockKeyhole, ShieldUser } from "lucide-react";
import { useListings } from "@/hooks/useListings";
import { usePageMeta } from "@/hooks/usePageMeta";
import Layout from "@/layout/Layout";
import api from "@/lib/api";
import { autoListingSeo } from "@/lib/listingSeo";
import { mediaUrl } from "@/lib/media";
import { listingData } from "@/lib/structuredData";
import ContactSection from "@/myComponents/home/ContactSection";
import AboutProperty from "@/myComponents/propertyDetails/AboutProperty";
import HouseCarousel from "@/myComponents/propertyDetails/HouseCarousel";
import MapLocation from "@/myComponents/propertyDetails/MapLocation";
import PropertyDetailSec from "@/myComponents/propertyDetails/PropertyDetailSec";
import TagList from "@/myComponents/propertyDetails/TagList";
import PropertyCard from "@/utils/PropertyCard";

const REASONS = [
  { Icon: LockKeyhole, text: "Secure booking" },
  { Icon: CircleCheckBig, text: "Clear pricing" },
  { Icon: CalendarCheck, text: "Easy booking process" },
  { Icon: ShieldUser, text: "Support from our team" },
];

const PropertyDetailsPage = () => {
  const { type: typeParam, id } = useParams();
  const type = typeParam.toLowerCase() === "land" ? "Land" : "Home";
  const [state, setState] = useState({ property: null, status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const { listings } = useListings();

  useEffect(() => {
    let active = true;
    setState({ property: null, status: "loading" });
    api
      .post(type === "Land" ? "/land/land-detail" : "/home/home-detail", { id })
      .then((res) => active && setState({ property: { ...res.data.data, type }, status: "ready" }))
      .catch((error) => {
        // 400 means the ID in the address is not a real one.
        const missing = [400, 404].includes(error.response?.status);
        if (active) setState({ property: null, status: missing ? "missing" : "error" });
      });
    return () => {
      active = false;
    };
  }, [type, id, attempt]);

  const { property, status } = state;
  const seo = property && autoListingSeo(property);
  usePageMeta({
    title: property?.seoTitle || seo?.title || "Property",
    description: property?.seoDescription || seo?.description,
    image: property?.images?.[0] && mediaUrl(property.images[0]),
    hidden: status === "missing",
    data: property && listingData(property),
  });

  if (status === "loading") {
    return (
      <Layout>
        <p role="status" className="flex min-h-[60vh] items-center justify-center gap-2 text-lg">
          <Loader2 className="size-6 animate-spin" /> Loading property...
        </p>
      </Layout>
    );
  }

  if (!property) {
    return (
      <Layout>
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-6 text-center">
          <h1 className="text-2xl font-bold">
            {status === "missing" ? "Property not found" : "We could not load this property"}
          </h1>
          <p className="text-gray-600">
            {status === "missing"
              ? "It may have been sold or removed."
              : "Please check your connection and try again."}
          </p>
          {status === "error" && (
            <button
              type="button"
              onClick={() => setAttempt((count) => count + 1)}
              className="rounded-lg bg-[#004e2e] px-6 py-3 font-semibold text-white"
            >
              Try again
            </button>
          )}
          <Link to="/property" className="font-semibold text-emerald-800 underline">
            See all properties
          </Link>
        </div>
      </Layout>
    );
  }

  const latest = listings.filter((listing) => listing._id !== property._id).slice(0, 4);

  const question = `Hello, I am interested in "${property.title}" in ${property.location}. ${window.location.href}`;

  return (
    <Layout whatsappText={question}>
      <div className="container mx-auto px-4">
        <HouseCarousel title={property.title} images={property.images} />

        <div className="mb-6 gap-6 lg:grid lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-9">
            <AboutProperty property={property} question={question} />
            <PropertyDetailSec property={property} />
            {type === "Home" && (
              <TagList
                title="Amenities and Features"
                items={property.amenities}
                emptyMessage="No amenities listed."
              />
            )}
            <MapLocation property={property} />
            <TagList
              title="What's Nearby?"
              items={property.nearby}
              emptyMessage="No nearby places listed."
            />
          </div>

          <aside className="mt-6 space-y-6 lg:col-span-3 lg:mt-0">
            <div className="rounded-xl border-2 border-gray-200 p-4">
              <h2 className="text-xl font-semibold">Why Choose Us?</h2>
              <ul className="mt-4 space-y-2 text-sm text-gray-800">
                {REASONS.map(({ Icon, text }) => (
                  <li key={text} className="flex items-center gap-2">
                    <Icon className="size-4" /> {text}
                  </li>
                ))}
              </ul>
            </div>
            {latest.length > 0 && (
              <div className="rounded-xl border-2 border-gray-200 p-4">
                <h2 className="text-xl font-semibold">Latest Properties</h2>
                <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
                  {latest.map((listing) => (
                    <PropertyCard key={listing._id} property={listing} />
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
      <ContactSection />
    </Layout>
  );
};

export default PropertyDetailsPage;
