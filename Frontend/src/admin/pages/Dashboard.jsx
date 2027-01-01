import { useCallback, useEffect, useState } from "react";
import { Building2, ImagePlus, Inbox, Plus, Star } from "lucide-react";
import { Link } from "react-router-dom";
import ConfirmDialog from "@admin/components/ConfirmDialog";
import InstallApp from "@admin/components/InstallApp";
import LeadCard from "@admin/components/LeadCard";
import LoadError from "@admin/components/LoadError";
import { useLeads } from "@admin/hooks/useLeads";
import adminApi from "@admin/lib/api";
import { isNew } from "@admin/lib/leads";

const ACTIONS = [
  ["/dashboard/add_property", "Add property", Plus],
  ["/dashboard/gallery", "Upload photos", ImagePlus],
  ["/dashboard/testimonials?add=1", "Add review", Star],
];

const monthsOf = (leads) => {
  const now = new Date();
  return [5, 4, 3, 2, 1, 0].map((back) => {
    const month = new Date(now.getFullYear(), now.getMonth() - back, 1);
    return {
      label: month.toLocaleString("en", { month: "short" }),
      count: leads.filter((lead) => {
        const date = new Date(lead.createdAt);
        return date.getFullYear() === month.getFullYear() && date.getMonth() === month.getMonth();
      }).length,
    };
  });
};

const MonthChart = ({ leads }) => {
  const months = monthsOf(leads);
  const highest = Math.max(1, ...months.map(({ count }) => count));
  return (
    <ul className="flex h-40 items-end gap-3">
      {months.map(({ label, count }) => (
        <li
          key={label}
          className="flex h-full flex-1 flex-col items-center justify-end gap-1 text-sm"
        >
          <span className="font-semibold text-gray-900">{count}</span>
          <span
            aria-hidden="true"
            style={{ height: `${(count / highest) * 70}%` }}
            className="min-h-1 w-full max-w-12 rounded-t-lg bg-emerald-700"
          />
          <span className="text-gray-700">{label}</span>
        </li>
      ))}
    </ul>
  );
};

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  return hour < 17 ? "Good afternoon" : "Good evening";
};

const Dashboard = () => {
  const { leads, failed, loading, reload, setStatus, remove } = useLeads();
  const [properties, setProperties] = useState(null); // null until loaded
  const [propertyError, setPropertyError] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadProperties = useCallback(async () => {
    try {
      const res = await adminApi.get("/admin/get-all-properties");
      setProperties(res.data.data || []);
      setPropertyError(false);
    } catch {
      setPropertyError(true);
    }
  }, []);

  useEffect(() => {
    loadProperties();
  }, [loadProperties]);

  const newLeads = leads.filter(isNew);
  const available = properties?.filter((p) => p.status === "Available").length;
  const problems = [...failed, ...(propertyError ? ["Properties"] : [])];

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-gray-900">{greeting()}</h1>

      {problems.length > 0 && (
        <LoadError
          message={`Could not load: ${problems.join(", ")}.`}
          onRetry={() => {
            reload();
            loadProperties();
          }}
        />
      )}

      <div className="grid grid-cols-2 gap-3">
        <Link
          to="/dashboard/enquiries"
          className="rounded-2xl bg-[#004e2e] p-4 text-white hover:bg-[#003d24]"
        >
          <Inbox className="size-6" />
          <p className="mt-2 text-3xl font-bold">{loading ? "…" : newLeads.length}</p>
          <p className="text-sm">New enquiries</p>
        </Link>
        <Link
          to="/dashboard/all_property"
          className="rounded-2xl border bg-white p-4 text-gray-900 hover:bg-gray-50"
        >
          <Building2 className="size-6 text-emerald-800" />
          <p className="mt-2 text-3xl font-bold">{available ?? (propertyError ? "—" : "…")}</p>
          <p className="text-sm text-gray-700">Properties on website</p>
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {ACTIONS.map(([to, label, Icon]) => (
          <Link
            key={to}
            to={to}
            className="flex flex-col items-center gap-2 rounded-2xl border bg-white p-3 text-center text-sm font-semibold text-gray-800 hover:bg-gray-50"
          >
            <span className="flex size-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
              <Icon className="size-5" />
            </span>
            {label}
          </Link>
        ))}
      </div>

      <InstallApp />

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Waiting for your call</h2>
          <Link
            to="/dashboard/enquiries"
            className="flex min-h-11 items-center font-semibold text-emerald-800"
          >
            See all
          </Link>
        </div>
        {newLeads.length ? (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {newLeads.slice(0, 4).map((lead) => (
              <LeadCard key={lead.id} lead={lead} onStatus={setStatus} onDelete={setToDelete} />
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border bg-white p-6 text-center text-gray-600">
            {loading ? "Loading enquiries..." : "All done. No new enquiries."}
          </p>
        )}
      </section>

      {leads.length > 0 && (
        <section className="rounded-2xl border bg-white p-4">
          <h2 className="mb-3 text-lg font-semibold">Enquiries, last 6 months</h2>
          <MonthChart leads={leads} />
        </section>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this enquiry?"
        description={`The enquiry from ${toDelete?.name} will be removed.`}
        confirmLabel="Yes, delete"
        busy={deleting}
        onConfirm={async () => {
          setDeleting(true);
          if (await remove(toDelete)) setToDelete(null);
          setDeleting(false);
        }}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
};

export default Dashboard;
