import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import ConfirmDialog from "@admin/components/ConfirmDialog";
import LoadError from "@admin/components/LoadError";
import PageHeader from "@admin/components/PageHeader";
import QuickPhotoUpload from "@admin/components/QuickPhotoUpload";
import Segmented from "@admin/components/Segmented";
import ShowcaseEditor from "@admin/components/ShowcaseEditor";
import adminApi, { errorMessage } from "@admin/lib/api";
import Masonry from "@/components/common/Masonry";
import MasonryPhoto from "@/components/common/MasonryPhoto";
import { Button } from "@/components/ui/button";

const PAGE_SIZE = 40;
// Older entries have no category and count as sold.
const categoryOf = (item) => (item.category === "construction" ? "construction" : "sold");

const Showcase = () => {
  const [params, setParams] = useSearchParams();
  const category = params.get("tab") === "sold" ? "sold" : "construction";
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [visible, setVisible] = useState(PAGE_SIZE);

  const load = useCallback(async () => {
    try {
      const res = await adminApi.get("/gallery/get-all");
      setItems(res.data.data || []);
      setError("");
    } catch (err) {
      setError(errorMessage(err, "Could not load photos."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const shown = items.filter((item) => categoryOf(item) === category);
  const countOf = (name) => items.filter((item) => categoryOf(item) === name).length;
  const nameOf = (item) => item?.name || "photo";

  const handleSaved = (saved) => {
    setItems((all) =>
      all.some((item) => item._id === saved._id)
        ? all.map((item) => (item._id === saved._id ? saved : item))
        : [saved, ...all]
    );
    setEditing(null);
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await adminApi.post("/gallery/delete", { id: toDelete._id });
      setItems((all) => all.filter((item) => item._id !== toDelete._id));
      toast.success("Deleted");
      setToDelete(null);
    } catch (err) {
      toast.error(errorMessage(err, "It was not deleted"));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Photos">
        {category === "sold" && (
          <Button
            onClick={() => setEditing({})}
            className="min-h-11 bg-emerald-800 hover:bg-emerald-900"
          >
            <Plus /> Add sold property
          </Button>
        )}
      </PageHeader>

      <div className="max-w-md">
        <Segmented
          label="Photo section"
          value={category}
          onChange={(tab) => {
            setParams(tab === "sold" ? { tab } : {}, { replace: true });
            setVisible(PAGE_SIZE);
          }}
          options={[
            ["construction", `Construction (${countOf("construction")})`],
            ["sold", `Sold (${countOf("sold")})`],
          ]}
        />
      </div>

      {error && <LoadError message={error} onRetry={load} />}
      {/* Hidden, not removed, so uploads continue while the other tab is open. */}
      <div hidden={category !== "construction"}>
        <QuickPhotoUpload onUploaded={(item) => setItems((all) => [item, ...all])} />
      </div>

      {loading ? (
        <p role="status" className="py-16 text-center text-gray-600">
          Loading photos...
        </p>
      ) : shown.length ? (
        <Masonry
          items={shown.slice(0, visible)}
          getKey={(item) => item._id}
          renderItem={(item) => (
            <div className="overflow-hidden rounded-2xl border bg-white">
              <button
                type="button"
                aria-label={`Open ${nameOf(item)}`}
                onClick={() => setEditing(item)}
                className="group relative block w-full cursor-pointer"
              >
                <MasonryPhoto path={item.images?.[0]} alt={nameOf(item)} />
                {item.images?.length > 1 && (
                  <span className="absolute right-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-xs text-white">
                    {item.images.length} photos
                  </span>
                )}
              </button>
              {(item.name || item.sold_price) && (
                <div className="px-3 pt-2">
                  <p className="truncate text-sm font-semibold text-gray-900">{item.name}</p>
                  {item.sold_price && (
                    <p className="truncate text-sm text-gray-700">{item.sold_price}</p>
                  )}
                </div>
              )}
              <div className="flex justify-end">
                <button
                  type="button"
                  aria-label={`Edit ${nameOf(item)}`}
                  onClick={() => setEditing(item)}
                  className="flex size-11 items-center justify-center text-gray-700"
                >
                  <Pencil className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${nameOf(item)}`}
                  onClick={() => setToDelete(item)}
                  className="flex size-11 items-center justify-center text-red-700"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          )}
        />
      ) : (
        <p className="py-16 text-center text-gray-600">Nothing here yet.</p>
      )}
      {shown.length > visible && (
        <Button
          variant="outline"
          onClick={() => setVisible((count) => count + PAGE_SIZE)}
          className="min-h-12 w-full"
        >
          Show more
        </Button>
      )}

      {editing && (
        <ShowcaseEditor
          category={category}
          item={editing}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      )}
      <ConfirmDialog
        open={Boolean(toDelete)}
        title={toDelete?.name ? `Delete "${toDelete.name}"?` : "Delete this photo?"}
        description="It will be removed from the website."
        confirmLabel="Yes, delete"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
};

export default Showcase;
