import { ExternalLink } from "lucide-react";
import DetailRows from "./DetailRows";

const MapLocation = ({ property }) => {
  const { fullAddress, city, state, pincode, landmark, locality, locationLink, location } =
    property;
  const query = encodeURIComponent(
    [fullAddress || location, city, state, pincode].filter(Boolean).join(", ")
  );
  // Only ordinary web links are followed.
  const link = /^https?:\/\//i.test(locationLink || "")
    ? locationLink
    : `https://www.google.com/maps/search/?api=1&query=${query}`;

  return (
    <section className="mt-4 rounded-2xl border border-gray-300 p-4 sm:p-6">
      <h2 className="pb-4 text-xl font-semibold sm:text-2xl">Map Location</h2>
      <iframe
        title={`Map of ${fullAddress || location}`}
        className="mb-3 h-[30vh] w-full rounded-xl lg:h-[45vh]"
        src={`https://www.google.com/maps?q=${query}&output=embed`}
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className="mb-6 inline-flex min-h-11 items-center gap-1 font-semibold text-emerald-800 underline"
      >
        Open in Maps <ExternalLink className="size-4" />
      </a>
      <DetailRows
        rows={[
          ["Address", fullAddress || location],
          ["Locality", locality],
          ["Landmark", landmark],
          ["City", city],
          ["State", state],
          ["Pincode", pincode],
        ]}
      />
    </section>
  );
};

export default MapLocation;
