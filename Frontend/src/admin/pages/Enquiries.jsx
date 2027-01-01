import { useState } from "react";
import { Download } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import ConfirmDialog from "@admin/components/ConfirmDialog";
import LeadCard from "@admin/components/LeadCard";
import LoadError from "@admin/components/LoadError";
import PageHeader from "@admin/components/PageHeader";
import SearchBox from "@admin/components/SearchBox";
import Segmented from "@admin/components/Segmented";
import { useLeads } from "@admin/hooks/useLeads";
import { downloadCsv } from "@admin/lib/csv";
import { isNew, LEAD_KINDS } from "@admin/lib/leads";
import { Button } from "@/components/ui/button";

const PAGE_SIZE = 20;

const Enquiries = () => {
  const { leads, failed, loading, reload, setStatus, remove } = useLeads();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const show = params.get("show") || "new";
  const kind = params.get("kind") || "";
  const setParam = (name, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next, { replace: true });
    setVisible(PAGE_SIZE);
  };

  const ofKind = leads.filter((lead) => !kind || lead.kind === kind);
  const words = search.trim().toLowerCase();
  const matches = ofKind.filter(
    (lead) =>
      (show === "all" || isNew(lead)) &&
      (!words || [lead.name, lead.phone, ...lead.details].join(" ").toLowerCase().includes(words))
  );

  const exportCsv = () =>
    downloadCsv(
      "enquiries",
      ["Name", "Phone", "Type", "Details", "Status", "Date"],
      matches.map((lead) => [
        lead.name,
        lead.phone,
        LEAD_KINDS[lead.kind].label,
        lead.details.join(", "),
        lead.status,
        new Date(lead.createdAt).toLocaleDateString("en-IN"),
      ])
    );

  const confirmDelete = async () => {
    setDeleting(true);
    if (await remove(toDelete)) setToDelete(null);
    setDeleting(false);
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Enquiries">
        <Button
          variant="outline"
          onClick={exportCsv}
          disabled={!matches.length}
          className="min-h-11"
        >
          <Download /> Excel
        </Button>
      </PageHeader>

      {failed.length > 0 && (
        <LoadError message={`Could not load: ${failed.join(", ")}.`} onRetry={reload} />
      )}

      <div className="space-y-3 lg:flex lg:items-center lg:gap-3 lg:space-y-0">
        <Segmented
          label="Which enquiries"
          value={show}
          onChange={(value) => setParam("show", value)}
          options={[
            ["new", `New (${ofKind.filter(isNew).length})`],
            ["all", `All (${ofKind.length})`],
          ]}
        />
        <SearchBox value={search} onChange={setSearch} placeholder="Search name, phone or area" />
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[["", "Every type"], ...Object.entries(LEAD_KINDS).map(([key, k]) => [key, k.label])].map(
          ([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={kind === value}
              onClick={() => setParam("kind", value)}
              className={`min-h-11 shrink-0 rounded-full border px-4 text-sm font-medium ${
                kind === value
                  ? "border-emerald-800 bg-emerald-800 text-white"
                  : "bg-white text-gray-800"
              }`}
            >
              {label}
            </button>
          )
        )}
      </div>

      {loading ? (
        <p role="status" className="py-16 text-center text-gray-600">
          Loading enquiries...
        </p>
      ) : matches.length ? (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 2xl:grid-cols-3">
          {matches.slice(0, visible).map((lead) => (
            <LeadCard key={lead.id} lead={lead} onStatus={setStatus} onDelete={setToDelete} />
          ))}
        </div>
      ) : (
        <p className="py-16 text-center text-gray-600">
          {show === "new" && !words ? "All done. No new enquiries." : "No enquiries found."}
        </p>
      )}
      {matches.length > visible && (
        <Button
          variant="outline"
          onClick={() => setVisible((count) => count + PAGE_SIZE)}
          className="min-h-12 w-full"
        >
          Show more
        </Button>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this enquiry?"
        description={`The enquiry from ${toDelete?.name} will be removed.`}
        confirmLabel="Yes, delete"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
};

export default Enquiries;
