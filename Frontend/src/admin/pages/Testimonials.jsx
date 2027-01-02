import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Star, Trash2 } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import ConfirmDialog from "@admin/components/ConfirmDialog";
import EditorDialog from "@admin/components/EditorDialog";
import Field from "@admin/components/Field";
import LoadError from "@admin/components/LoadError";
import PageHeader from "@admin/components/PageHeader";
import adminApi, { errorMessage } from "@admin/lib/api";
import { Button } from "@/components/ui/button";
import { shrinkImage } from "@/lib/image";
import { mediaUrl } from "@/lib/media";

const RATINGS = [1, 2, 3, 4, 5];

const Stars = ({ value, onChange }) => (
  <div role="group" aria-label="Rating" className="flex">
    {RATINGS.map((rating) => (
      <button
        key={rating}
        type="button"
        aria-label={`${rating} stars`}
        aria-pressed={value === rating}
        onClick={() => onChange(rating)}
        className="flex size-11 items-center justify-center"
      >
        <Star
          className={`size-7 ${rating <= value ? "fill-amber-400 text-amber-500" : "text-gray-400"}`}
        />
      </button>
    ))}
  </div>
);

const ReviewEditor = ({ item, onClose, onSaved }) => {
  const [values, setValues] = useState({
    name: item.name || "",
    role: item.role || "",
    text: item.text || "",
    rating: item.rating || 5,
  });
  const [photo, setPhoto] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (name) => (value) => setValues((now) => ({ ...now, [name]: value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = {};
    if (!values.name.trim()) found.name = "Write the client's name";
    if (!values.text.trim()) found.text = "Write what the client said";
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      const form = new FormData();
      Object.entries(values).forEach(([name, value]) => form.append(name, value));
      if (item._id) form.append("id", item._id);
      if (photo) form.append("avatar", await shrinkImage(photo));
      await adminApi.post(item._id ? "/testimonial/update" : "/testimonial/add", form);
      toast.success("Review saved");
      onSaved();
    } catch (error) {
      toast.error(errorMessage(error, "It was not saved"));
      setBusy(false);
    }
  };

  return (
    <EditorDialog
      title={item._id ? "Edit review" : "Add review"}
      description="Shown on the homepage. Use only real words from real clients."
      busy={busy}
      onClose={onClose}
      onSubmit={handleSubmit}
    >
      <Stars value={values.rating} onChange={set("rating")} />
      <Field
        label="What the client said"
        rows={4}
        value={values.text}
        onChange={set("text")}
        error={errors.text}
        required
      />
      <Field
        label="Client's name"
        value={values.name}
        onChange={set("name")}
        error={errors.name}
        required
      />
      <Field
        label="About the client"
        value={values.role}
        onChange={set("role")}
        placeholder="e.g. Home buyer, Lucknow"
      />
      <label className="block text-sm font-semibold text-gray-800">
        Photo (optional)
        <input
          type="file"
          onChange={(event) => setPhoto(event.target.files[0] || null)}
          className="mt-1 block w-full rounded-xl border-2 border-gray-300 p-2 text-sm font-normal file:mr-3 file:min-h-9 file:rounded-lg file:border-0 file:bg-gray-200 file:px-4"
        />
      </label>
    </EditorDialog>
  );
};

const Testimonials = () => {
  const [picked, setPicked] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // "?add=1" opens the form straight away from the Add menu.
  const [params, setParams] = useSearchParams();
  const editing = params.get("add") ? {} : picked;
  const setEditing = (item) => {
    setPicked(item);
    if (params.get("add")) setParams({}, { replace: true });
  };
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await adminApi.get("/testimonial/get-all");
      setItems(res.data.data || []);
      setError("");
    } catch (err) {
      setError(errorMessage(err, "Could not load reviews."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await adminApi.post("/testimonial/delete", { id: toDelete._id });
      setItems((all) => all.filter((item) => item._id !== toDelete._id));
      toast.success("Review deleted");
      setToDelete(null);
    } catch (err) {
      toast.error(errorMessage(err, "It was not deleted"));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Reviews">
        <Button
          onClick={() => setEditing({})}
          className="min-h-11 bg-emerald-800 hover:bg-emerald-900"
        >
          <Plus /> Add review
        </Button>
      </PageHeader>
      {error && <LoadError message={error} onRetry={load} />}
      {!items.length && !error && (
        <p className="py-16 text-center text-gray-600">
          {loading ? "Loading reviews..." : "No reviews yet. Add what a happy client told you."}
        </p>
      )}
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <li key={item._id} className="flex flex-col rounded-2xl border bg-white p-4">
            <p className="text-amber-700" aria-label={`${item.rating} out of 5 stars`} role="img">
              {"★".repeat(item.rating || 5)}
            </p>
            <p className="my-2 flex-1 text-gray-800">{item.text}</p>
            <div className="flex items-center gap-3">
              {item.avatar && (
                <img
                  src={mediaUrl(item.avatar)}
                  alt=""
                  className="size-10 rounded-full object-cover"
                />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-gray-900">{item.name}</p>
                <p className="truncate text-sm text-gray-600">{item.role}</p>
              </div>
              <button
                type="button"
                aria-label={`Edit review from ${item.name}`}
                onClick={() => setEditing(item)}
                className="flex size-11 items-center justify-center text-gray-700"
              >
                <Pencil className="size-4" />
              </button>
              <button
                type="button"
                aria-label={`Delete review from ${item.name}`}
                onClick={() => setToDelete(item)}
                className="flex size-11 items-center justify-center text-red-700"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          </li>
        ))}
      </ul>

      {editing && (
        <ReviewEditor
          item={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this review?"
        description={`The review from ${toDelete?.name} will be removed from the website.`}
        confirmLabel="Yes, delete"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
};

export default Testimonials;
