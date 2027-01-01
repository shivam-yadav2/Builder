import { useCallback, useEffect, useState } from "react";
import { Download, Trash2 } from "lucide-react";
import { toast } from "sonner";
import ConfirmDialog from "@admin/components/ConfirmDialog";
import ContactActions from "@admin/components/ContactActions";
import LoadError from "@admin/components/LoadError";
import adminApi, { errorMessage } from "@admin/lib/api";
import { downloadCsv } from "@admin/lib/csv";
import { DataTable } from "@admin/utils/Datatable";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const STATUS_CLASS = { New: "text-blue-800", Contacted: "text-amber-800", Closed: "text-gray-700" };
const STATUSES = Object.keys(STATUS_CLASS);
const statusOf = (enquiry) => enquiry.status || "New";

const GeneralInquiry = () => {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("All");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await adminApi.get("/enquiry/get-enquiry");
      setEnquiries(res.data?.data || []);
    } catch (err) {
      setError(errorMessage(err, "Could not load enquiries."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = tab === "All" ? enquiries : enquiries.filter((e) => statusOf(e) === tab);
  const countOf = (name) =>
    name === "All" ? enquiries.length : enquiries.filter((e) => statusOf(e) === name).length;

  const setStatus = (id, status) =>
    setEnquiries((all) => all.map((e) => (e._id === id ? { ...e, status } : e)));

  const changeStatus = async (enquiry, status) => {
    setStatus(enquiry._id, status);
    try {
      await adminApi.post("/enquiry/update-status", { id: enquiry._id, status });
      toast.success(`Marked as ${status}`);
    } catch (err) {
      setStatus(enquiry._id, enquiry.status);
      toast.error(errorMessage(err, "Status was not changed"));
    }
  };

  const deleteEnquiry = async () => {
    setDeleting(true);
    try {
      await adminApi.post("/enquiry/delete-enquiry", { id: toDelete._id });
      setEnquiries((all) => all.filter((e) => e._id !== toDelete._id));
      toast.success("Enquiry deleted");
      setToDelete(null);
    } catch (err) {
      toast.error(errorMessage(err, "Enquiry was not deleted"));
    } finally {
      setDeleting(false);
    }
  };

  const exportCsv = () =>
    downloadCsv(
      "enquiries",
      ["Name", "Mobile", "Email", "Budget", "Message", "Status", "Date"],
      visible.map((e) => [
        e.name,
        e.phone,
        e.email,
        e.budget,
        e.message,
        statusOf(e),
        new Date(e.createdAt).toLocaleDateString("en-IN"),
      ])
    );

  const columns = [
    { accessorKey: "name", header: "Name" },
    { accessorKey: "phone", header: "Mobile" },
    { accessorKey: "email", header: "Email", cell: ({ row }) => row.original.email || "—" },
    {
      accessorKey: "budget",
      header: "Budget (₹)",
      cell: ({ row }) => row.original.budget?.toLocaleString("en-IN") || "—",
    },
    {
      accessorKey: "message",
      header: "Message",
      cell: ({ row }) => (
        <span className="block max-w-xs whitespace-pre-line break-words">
          {row.original.message || "—"}
        </span>
      ),
    },
    {
      accessorKey: "createdAt",
      header: "Received",
      cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString("en-IN"),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const enquiry = row.original;
        return (
          <Select
            value={statusOf(enquiry)}
            onValueChange={(status) => changeStatus(enquiry, status)}
          >
            <SelectTrigger
              aria-label={`Status of ${enquiry.name}`}
              className={`w-32 font-medium ${STATUS_CLASS[statusOf(enquiry)]}`}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUSES.map((status) => (
                <SelectItem key={status} value={status}>
                  {status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      },
    },
    {
      id: "actions",
      header: "Actions",
      enableSorting: false,
      enableHiding: false,
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <ContactActions name={row.original.name} phone={row.original.phone} />
          <Button
            variant="destructive"
            size="icon"
            aria-label={`Delete enquiry from ${row.original.name}`}
            onClick={() => setToDelete(row.original)}
          >
            <Trash2 />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold sm:text-3xl">General Inquiries</h1>
        <Button variant="outline" onClick={exportCsv} disabled={!visible.length}>
          <Download /> Export CSV
        </Button>
      </div>
      {error && <LoadError message={error} onRetry={load} />}

      <div className="flex flex-wrap gap-2">
        {["All", ...STATUSES].map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={tab === name}
            onClick={() => setTab(name)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${
              tab === name
                ? "bg-emerald-800 text-white"
                : "bg-gray-100 text-gray-800 hover:bg-gray-200"
            }`}
          >
            {name} ({countOf(name)})
          </button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{loading ? "Loading..." : `${tab} inquiries (${visible.length})`}</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={visible}
            filterColumnId="name"
            filterPlaceholder="Search by name..."
          />
        </CardContent>
      </Card>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this enquiry?"
        description={`The enquiry from ${toDelete?.name} will be removed from this list.`}
        confirmLabel="Yes, delete"
        busy={deleting}
        onConfirm={deleteEnquiry}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
};

export default GeneralInquiry;
