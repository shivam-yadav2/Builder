import { useCallback, useEffect, useState } from "react";
import { BadgeCheck, ExternalLink, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import ConfirmDialog from "@admin/components/ConfirmDialog";
import Field from "@admin/components/Field";
import LoadError from "@admin/components/LoadError";
import PageHeader from "@admin/components/PageHeader";
import SearchBox from "@admin/components/SearchBox";
import Segmented from "@admin/components/Segmented";
import adminApi, { errorMessage } from "@admin/lib/api";
import { listingUrl } from "@admin/lib/listings";
import Media from "@/components/common/Media";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatINR, getPrice, intentLabel } from "@/lib/price";

const STATUS_CLASS = {
  Available: "bg-emerald-100 text-emerald-900",
  Pending: "bg-amber-100 text-amber-900",
  Sold: "bg-red-100 text-red-900",
};
const ICON_BUTTON =
  "flex size-11 items-center justify-center rounded-xl text-gray-700 hover:bg-gray-100";
const PAGE_SIZE = 20;
const today = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD in local time

const PropertyList = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [toDelete, setToDelete] = useState(null);
  const [toSell, setToSell] = useState(null);
  const [sale, setSale] = useState({ price: "", date: "" });
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await adminApi.get("/admin/get-all-properties");
      setProperties(res.data.data || []);
      setError("");
    } catch (err) {
      setError(errorMessage(err, "Could not load properties."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const words = search.trim().toLowerCase();
  const matches = properties.filter(
    (p) =>
      (!status || p.status === status) &&
      (!words || [p.title, p.location, p.city, p.locality].join(" ").toLowerCase().includes(words))
  );
  const countOf = (name) => properties.filter((p) => p.status === name).length;
  const change = (id, values) =>
    setProperties((all) => all.map((p) => (p._id === id ? { ...p, ...values } : p)));

  const toggleFeatured = async (property) => {
    const isFeatured = !property.isFeatured;
    change(property._id, { isFeatured });
    try {
      await adminApi.post(listingUrl(property.type, "update"), { id: property._id, isFeatured });
      toast.success(isFeatured ? "Shown first on the homepage" : "No longer shown first");
    } catch (err) {
      change(property._id, { isFeatured: !isFeatured });
      toast.error(errorMessage(err, "It was not changed"));
    }
  };

  const deleteProperty = async () => {
    setBusy(true);
    try {
      await adminApi.post(listingUrl(toDelete.type, "delete"), { id: toDelete._id });
      setProperties((all) => all.filter((p) => p._id !== toDelete._id));
      toast.success("Property deleted");
      setToDelete(null);
    } catch (err) {
      toast.error(errorMessage(err, "Property was not deleted"));
    } finally {
      setBusy(false);
    }
  };

  const openSell = (property) => {
    setSale({ price: formatINR(getPrice(property).total), date: today() });
    setToSell(property);
  };

  const markSold = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await adminApi.post("/admin/mark-sold", {
        id: toSell._id,
        type: toSell.type,
        sold_price: sale.price,
        sold_date: sale.date,
      });
      change(toSell._id, { status: "Sold" });
      toast.success("Marked as sold and added to Sold Properties");
      setToSell(null);
    } catch (err) {
      toast.error(errorMessage(err, "It was not marked as sold"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Properties">
        <Button asChild className="min-h-11 bg-emerald-800 hover:bg-emerald-900">
          <Link to="/dashboard/add_property">
            <Plus /> Add property
          </Link>
        </Button>
      </PageHeader>

      {error && <LoadError message={error} onRetry={load} />}

      <div className="space-y-3 lg:flex lg:items-center lg:gap-3 lg:space-y-0">
        <Segmented
          label="Status"
          value={status}
          onChange={setStatus}
          options={[
            ["", `All (${properties.length})`],
            ["Available", `Available (${countOf("Available")})`],
            ["Sold", `Sold (${countOf("Sold")})`],
          ]}
        />
        <SearchBox value={search} onChange={setSearch} placeholder="Search name or area" />
      </div>

      {loading ? (
        <p role="status" className="py-16 text-center text-gray-600">
          Loading properties...
        </p>
      ) : (
        !matches.length && (
          <p className="py-16 text-center text-gray-600">
            {properties.length ? "No property found." : "No properties yet. Add your first one."}
          </p>
        )
      )}

      <ul className="grid grid-cols-1 gap-3 xl:grid-cols-2">
        {matches.slice(0, visible).map((property) => (
          <li key={property._id} className="overflow-hidden rounded-2xl border bg-white">
            <Link
              to={`/dashboard/edit_property/${property.type}/${property._id}`}
              className="flex gap-3 p-3 hover:bg-gray-50"
            >
              <Media
                path={property.images?.[0]}
                alt=""
                className="size-24 shrink-0 rounded-xl bg-gray-100 object-cover"
              />
              <div className="min-w-0 flex-1">
                <h2 className="line-clamp-2 font-semibold text-gray-900">{property.title}</h2>
                <p className="truncate text-sm text-gray-600">{property.location}</p>
                <p className="mt-1 font-bold text-gray-900">
                  {formatINR(getPrice(property).total)}
                </p>
                <p className="mt-1 flex flex-wrap gap-1 text-xs font-medium">
                  <span className={`rounded-full px-2 py-0.5 ${STATUS_CLASS[property.status]}`}>
                    {property.status}
                  </span>
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-gray-800">
                    {property.type === "Home" ? "House" : "Land"} ·{" "}
                    {intentLabel(property.propertyType)}
                  </span>
                </p>
              </div>
            </Link>
            <div className="flex items-center border-t px-2">
              <Link
                to={`/dashboard/edit_property/${property.type}/${property._id}`}
                className="flex min-h-12 flex-1 items-center justify-center gap-2 text-sm font-semibold text-emerald-800"
              >
                <Pencil className="size-4" /> Edit
              </Link>
              {property.status !== "Sold" && (
                <button
                  type="button"
                  onClick={() => openSell(property)}
                  className="flex min-h-12 flex-1 items-center justify-center gap-2 text-sm font-semibold text-gray-800"
                >
                  <BadgeCheck className="size-4" /> Mark sold
                </button>
              )}
              <button
                type="button"
                aria-pressed={Boolean(property.isFeatured)}
                aria-label={`Show ${property.title} first`}
                title="Show first on the homepage"
                onClick={() => toggleFeatured(property)}
                className={ICON_BUTTON}
              >
                <Star
                  className={`size-5 ${property.isFeatured ? "fill-amber-400 text-amber-500" : ""}`}
                />
              </button>
              <a
                href={`/property-details/${property.type}/${property._id}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`See ${property.title} on the website`}
                title="See on the website"
                className={ICON_BUTTON}
              >
                <ExternalLink className="size-5" />
              </a>
              <button
                type="button"
                aria-label={`Delete ${property.title}`}
                title="Delete"
                onClick={() => setToDelete(property)}
                className={`${ICON_BUTTON} hover:text-red-700`}
              >
                <Trash2 className="size-5" />
              </button>
            </div>
          </li>
        ))}
      </ul>
      {matches.length > visible && (
        <Button
          variant="outline"
          onClick={() => setVisible((count) => count + PAGE_SIZE)}
          className="min-h-12 w-full"
        >
          Show more
        </Button>
      )}

      <Dialog open={Boolean(toSell)} onOpenChange={(open) => !open && setToSell(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mark as sold</DialogTitle>
            <DialogDescription>
              {toSell?.title} moves to Sold Properties on the website, with its photos.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={markSold} className="space-y-4">
            <Field
              label="Sold for"
              value={sale.price}
              onChange={(price) => setSale((now) => ({ ...now, price }))}
              hint="Shown to visitors exactly as written"
              required
            />
            <Field
              label="Date"
              type="date"
              value={sale.date}
              onChange={(date) => setSale((now) => ({ ...now, date }))}
              required
            />
            <Button
              type="submit"
              disabled={busy || !sale.price.trim() || !sale.date}
              className="min-h-12 w-full bg-emerald-800 hover:bg-emerald-900"
            >
              {busy ? "Saving..." : "Mark sold"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this property?"
        description={`${toDelete?.title} will be removed from the website.`}
        confirmLabel="Yes, delete"
        busy={busy}
        onConfirm={deleteProperty}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
};

export default PropertyList;
