import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import ChipPicker from "@admin/components/ChipPicker";
import Field from "@admin/components/Field";
import LoadError from "@admin/components/LoadError";
import PhotoPicker from "@admin/components/PhotoPicker";
import SearchPreview from "@admin/components/SearchPreview";
import Segmented from "@admin/components/Segmented";
import adminApi, { errorMessage } from "@admin/lib/api";
import { detailUrl, draft, listingUrl } from "@admin/lib/listings";
import { appendPhotos } from "@admin/lib/photos";
import { Button } from "@/components/ui/button";
import { autoListingSeo } from "@/lib/listingSeo";
import { formatINR, getPrice } from "@/lib/price";

const NEARBY = ["School", "Hospital", "Market", "Metro", "Park", "Mall", "Police Station"];
const AMENITIES = ["Lift", "Garden", "Security", "Power Backup", "Gym", "Pool", "Clubhouse"];

const TEXT = {
  title: "",
  location: "",
  city: "Lucknow",
  landArea: "",
  unitPrice: "",
  description: "",
  fullAddress: "",
  pincode: "",
  state: "Uttar Pradesh",
  locality: "",
  landmark: "",
  locationLink: "",
  seoTitle: "",
  seoDescription: "",
};
const HOME_ONLY = {
  bedrooms: "",
  bathrooms: "",
  rooms: "",
  kitchen: "",
  floor: "",
  parkingSlots: "",
  carpetArea: "",
  buildYear: "",
};
const NEW_LISTING = {
  ...TEXT,
  ...HOME_ONLY,
  type: "Home",
  propertyType: "sale",
  propertyFor: "residencial",
  status: "Available",
  nearby: [],
  amenities: [],
};

// Older records keep a list as one comma-separated text.
const toList = (items) =>
  (items || []).flatMap((item) => item.split(",").map((part) => part.trim())).filter(Boolean);

const fromSaved = (saved, type) => ({
  ...NEW_LISTING,
  ...Object.fromEntries(
    Object.keys({ ...TEXT, ...HOME_ONLY }).map((key) => [key, String(saved[key] ?? "")])
  ),
  type,
  propertyType: saved.propertyType === "buy" ? "sale" : saved.propertyType || "sale",
  propertyFor: saved.propertyFor || "residencial",
  status: saved.status || "Available",
  nearby: toList(saved.nearby),
  amenities: toList(saved.amenities),
});

const validate = (values, photos) => {
  const errors = {};
  if (!photos.length) errors.photos = "Add at least one photo";
  if (!values.title.trim()) errors.title = "Write a name for the property";
  if (!(Number(values.unitPrice) > 0)) errors.unitPrice = "Enter the price";
  if (!(Number(values.landArea) > 0)) errors.landArea = "Enter the area";
  if (!values.location.trim()) errors.location = "Enter the area name";
  if (!values.city.trim()) errors.city = "Enter the city";
  if (values.locationLink && !/^https?:\/\/\S+$/i.test(values.locationLink.trim())) {
    errors.locationLink = "Paste the full link, starting with https://";
  }
  return errors;
};

const Section = ({ title, children }) => (
  <section className="space-y-4 rounded-2xl border bg-white p-4 sm:p-6">
    <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
    {children}
  </section>
);

// One screen for adding and editing. Only photos, name, price, area and place
// are needed. Everything else is tucked away as optional.
const PropertyForm = () => {
  const { type: editType, id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const formRef = useRef(null);
  const [values, setValues] = useState(() =>
    isEdit ? NEW_LISTING : { ...NEW_LISTING, ...draft.read() }
  );
  const [photos, setPhotos] = useState([]);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState(isEdit ? "loading" : "ready"); // loading | ready | saving
  const [loadError, setLoadError] = useState("");
  const isHome = values.type === "Home";

  useEffect(() => {
    if (!id) return;
    adminApi
      .post(detailUrl(editType), { id })
      .then((res) => {
        setValues(fromSaved(res.data.data, editType));
        setPhotos(res.data.data.images || []);
        setState("ready");
      })
      .catch((error) => setLoadError(errorMessage(error, "Could not open this property.")));
  }, [editType, id]);

  useEffect(() => {
    if (!isEdit) draft.save(values);
  }, [isEdit, values]);

  const set = (name) => (value) => {
    setValues((now) => ({ ...now, [name]: value }));
    setErrors((now) => ({ ...now, [name]: "" }));
  };
  const field = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: set(name),
  });
  const number = (name) => ({ ...field(name), inputMode: "decimal", type: "number", min: 0 });

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = validate(values, photos);
    setErrors(found);
    if (Object.keys(found).length) {
      toast.error("Please fill in the marked boxes");
      requestAnimationFrame(() => {
        const first = formRef.current.querySelector('[aria-invalid="true"]');
        if (first && !found.photos) first.focus();
        else window.scrollTo({ top: 0, behavior: "smooth" });
      });
      return;
    }

    setState("saving");
    try {
      const form = new FormData();
      if (isEdit) form.append("id", id);
      const skipped = [
        "type",
        ...(isHome ? [] : [...Object.keys(HOME_ONLY), "amenities", "propertyFor"]),
      ];
      for (const [name, value] of Object.entries(values)) {
        if (!skipped.includes(name)) {
          form.append(name, Array.isArray(value) ? JSON.stringify(value) : value.trim());
        }
      }
      await appendPhotos(form, photos);
      await adminApi.post(listingUrl(values.type, isEdit ? "update" : "add"), form);
      if (!isEdit) draft.clear();
      toast.success(isEdit ? "Changes saved" : "Property is live on the website");
      navigate("/dashboard/all_property");
    } catch (error) {
      toast.error(errorMessage(error, "It was not saved. Please try again."));
      setState("ready");
    }
  };

  if (loadError) return <LoadError message={loadError} onRetry={() => window.location.reload()} />;
  if (state === "loading") {
    return (
      <p role="status" className="py-16 text-center text-gray-600">
        Opening property...
      </p>
    );
  }

  const listing = { ...values, unitPrice: Number(values.unitPrice) };
  const { total } = getPrice(listing);
  const auto = autoListingSeo(listing);

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Back to properties"
          onClick={() => navigate("/dashboard/all_property")}
          className="flex size-11 items-center justify-center rounded-xl hover:bg-gray-100"
        >
          <ArrowLeft className="size-5" />
        </button>
        <h1 className="text-2xl font-bold">{isEdit ? "Edit property" : "Add property"}</h1>
      </div>

      <Section title="Photos">
        <PhotoPicker
          photos={photos}
          error={errors.photos}
          onChange={(next) => {
            setPhotos(next);
            setErrors((now) => ({ ...now, photos: "" }));
          }}
        />
      </Section>

      <Section title="Basic details">
        {!isEdit && (
          <Segmented
            label="House or land"
            value={values.type}
            onChange={set("type")}
            options={[
              ["Home", "House / Building"],
              ["Land", "Land / Plot"],
            ]}
          />
        )}
        <Segmented
          label="Available for"
          value={values.propertyType}
          onChange={set("propertyType")}
          options={[
            ["sale", "Sale"],
            ["rent", "Rent"],
            ["both", "Both"],
          ]}
        />
        <Field
          {...field("title")}
          label="Name"
          placeholder={
            isHome ? "e.g. 3 BHK house in Gomti Nagar" : "e.g. Corner plot in Jankipuram"
          }
          required
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            {...number("unitPrice")}
            label={isHome ? "Full price (₹)" : "Price per sq ft (₹)"}
            placeholder={isHome ? "e.g. 5500000" : "e.g. 1800"}
            suffix={total > 0 && (isHome ? formatINR(total) : `Total ${formatINR(total)}`)}
            required
          />
          <Field
            {...number("landArea")}
            label="Plot size (sq ft)"
            placeholder="e.g. 1200"
            required
          />
          <Field
            {...field("location")}
            label="Area / locality"
            placeholder="e.g. Gomti Nagar"
            required
          />
          <Field {...field("city")} label="City" required />
          {isHome && (
            <>
              <Field {...number("bedrooms")} label="Bedrooms" placeholder="e.g. 3" />
              <Field {...number("bathrooms")} label="Bathrooms" placeholder="e.g. 2" />
            </>
          )}
        </div>
        <Field
          {...field("description")}
          label="Description"
          rows={4}
          placeholder="Condition, road, connectivity and what makes it special"
          hint="Two or three sentences help buyers and Google."
        />
        {isEdit && (
          <Segmented
            label="Status"
            value={values.status}
            onChange={set("status")}
            options={[
              ["Available", "Available"],
              ["Pending", "On hold"],
              ["Sold", "Sold"],
            ]}
          />
        )}
      </Section>

      <details className="group rounded-2xl border bg-white p-4 sm:p-6">
        <summary className="flex min-h-11 cursor-pointer items-center text-lg font-semibold text-gray-900">
          More details (optional)
        </summary>
        <div className="mt-4 space-y-5">
          <ChipPicker
            label="Nearby"
            options={NEARBY}
            value={values.nearby}
            onChange={set("nearby")}
          />
          {isHome && (
            <>
              <ChipPicker
                label="Amenities"
                options={AMENITIES}
                value={values.amenities}
                onChange={set("amenities")}
              />
              <Segmented
                label="Used for"
                value={values.propertyFor}
                onChange={set("propertyFor")}
                options={[
                  ["residencial", "Residential"],
                  ["commercial", "Commercial"],
                ]}
              />
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                <Field {...number("rooms")} label="Total rooms" />
                <Field {...number("kitchen")} label="Kitchens" />
                <Field {...number("floor")} label="Floors" />
                <Field {...number("parkingSlots")} label="Parking" />
                <Field {...number("carpetArea")} label="Carpet (sq ft)" />
                <Field {...number("buildYear")} label="Year built" />
              </div>
            </>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field {...field("fullAddress")} label="Full address" />
            <Field {...field("landmark")} label="Landmark" />
            <Field {...field("locality")} label="Colony / sector" />
            <Field {...field("pincode")} label="Pincode" inputMode="numeric" maxLength={6} />
            <Field {...field("state")} label="State" />
            <Field
              {...field("locationLink")}
              label="Google Maps link"
              inputMode="url"
              hint="Google Maps, then Share, then Copy link"
            />
          </div>
        </div>
      </details>

      <details className="rounded-2xl border bg-white p-4 sm:p-6">
        <summary className="flex min-h-11 cursor-pointer items-center text-lg font-semibold text-gray-900">
          How it looks on Google (optional)
        </summary>
        <div className="mt-4 space-y-4">
          <p className="text-sm text-gray-700">
            This is written for you. Change it only if you want different words.
          </p>
          <SearchPreview
            url="Your website › property"
            title={values.seoTitle || auto.title}
            description={values.seoDescription || auto.description}
          />
          <Field
            {...field("seoTitle")}
            label="Google title"
            placeholder={auto.title}
            maxLength={120}
            hint={`${values.seoTitle.length} letters. About 60 fit on Google.`}
          />
          <Field
            {...field("seoDescription")}
            label="Google description"
            rows={3}
            placeholder={auto.description}
            maxLength={320}
            hint={`${values.seoDescription.length} letters. About 155 fit on Google.`}
          />
        </div>
      </details>

      <div className="sticky bottom-[calc(0.5rem+env(safe-area-inset-bottom))] z-20 rounded-2xl border bg-white/95 p-3 shadow-lg backdrop-blur lg:bottom-4">
        <Button
          type="submit"
          disabled={state === "saving"}
          className="min-h-12 w-full bg-emerald-800 text-base hover:bg-emerald-900"
        >
          {state === "saving" ? (
            <>
              <Loader2 className="animate-spin" /> Saving...
            </>
          ) : isEdit ? (
            "Save changes"
          ) : (
            "Put on website"
          )}
        </Button>
      </div>
    </form>
  );
};

export default PropertyForm;
