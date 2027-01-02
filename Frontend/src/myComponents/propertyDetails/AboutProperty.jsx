import { useState } from "react";
import { Bath, BedDouble, Heart, MessageCircle, Phone, Printer, Ruler, Share2 } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { useSite } from "@/hooks/useSite";
import { formatPhone, phoneUrl, whatsappUrl } from "@/lib/company";
import { formatFullINR, getPrice, intentLabel } from "@/lib/price";

const STORAGE_KEY = "savedProperties";

// Storage can be blocked in private windows, so failures are ignored.
const readSaved = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

const STATUS_CLASS = { Available: "bg-emerald-700", Sold: "bg-red-700", Pending: "bg-gray-600" };

const Fact = ({ icon: Icon, children }) => (
  <li className="flex items-center gap-1">
    <Icon className="size-4" /> {children}
  </li>
);

const AboutProperty = ({ property, question }) => {
  const [saved, setSaved] = useState(() => readSaved().includes(property._id));
  const { total, perSqft } = getPrice(property);
  const { business } = useSite();

  const toggleSaved = () => {
    const others = readSaved().filter((id) => id !== property._id);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved ? others : [...others, property._id]));
    } catch {
      toast.error("Your browser does not allow saving");
      return;
    }
    setSaved(!saved);
    toast.success(saved ? "Removed from saved properties" : "Saved on this device");
  };

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: property.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied");
      }
    } catch (error) {
      // AbortError means the visitor closed the share menu.
      if (error.name !== "AbortError") toast.error("Could not share this link");
    }
  };

  return (
    <section className="space-y-5 rounded-lg border p-4 sm:p-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row">
        <div>
          <div className="mb-2 flex flex-wrap gap-2 text-xs font-semibold uppercase text-white">
            <span
              className={`rounded-full px-3 py-1 ${STATUS_CLASS[property.status] || "bg-gray-600"}`}
            >
              {property.status}
            </span>
            <span className="rounded-full bg-gray-800 px-3 py-1">
              For {intentLabel(property.propertyType)}
            </span>
          </div>
          <h1 className="text-2xl font-bold sm:text-3xl">{property.title}</h1>
          <p className="mt-1 text-gray-600">{property.location}</p>
          <p className="mt-3 text-xl font-semibold text-[#086DA5] sm:text-2xl">
            {total ? formatFullINR(total) : "Price on request"}
            {perSqft && (
              <span className="text-sm text-gray-600"> ({formatFullINR(perSqft)} per sq ft)</span>
            )}
          </p>
          <ul className="mt-3 flex flex-wrap gap-4 text-sm">
            {property.type === "Home" && (
              <>
                {property.bedrooms && <Fact icon={BedDouble}>{property.bedrooms} beds</Fact>}
                {property.bathrooms && <Fact icon={Bath}>{property.bathrooms} baths</Fact>}
              </>
            )}
            <Fact icon={Ruler}>{property.landArea} sq ft</Fact>
          </ul>
        </div>

        <div className="flex gap-3 print:hidden">
          <Button
            variant="outline"
            size="icon"
            className="size-11"
            onClick={toggleSaved}
            aria-pressed={saved}
            aria-label="Save property"
          >
            <Heart className={saved ? "fill-red-600 text-red-600" : ""} />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="size-11"
            onClick={share}
            aria-label="Share property"
          >
            <Share2 />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="size-11"
            onClick={() => window.print()}
            aria-label="Print this page"
          >
            <Printer />
          </Button>
        </div>
      </div>

      <div className="hidden gap-3 md:flex print:hidden">
        {business.whatsapp && (
          <Button asChild size="lg" className="bg-green-700 text-white hover:bg-green-800">
            <a
              href={whatsappUrl(business.whatsapp, question)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle /> Ask on WhatsApp
            </a>
          </Button>
        )}
        {business.phone && (
          <Button asChild size="lg" variant="outline">
            <a href={phoneUrl(business.phone)}>
              <Phone /> {formatPhone(business.phone)}
            </a>
          </Button>
        )}
      </div>

      {property.description && (
        <div>
          <h2 className="mb-2 text-lg font-semibold">Description</h2>
          <p className="whitespace-pre-line text-gray-700">{property.description}</p>
        </div>
      )}
    </section>
  );
};

export default AboutProperty;
