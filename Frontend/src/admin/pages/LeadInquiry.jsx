import { useCallback, useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import ConfirmDialog from "@admin/components/ConfirmDialog";
import ContactActions from "@admin/components/ContactActions";
import LoadError from "@admin/components/LoadError";
import adminApi, { errorMessage } from "@admin/lib/api";
import { LEAD_KINDS, LEAD_STATUSES } from "@admin/lib/leads";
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

const LeadInquiry = ({ kind }) => {
  const { title, endpoint, columns: extraColumns } = LEAD_KINDS[kind];
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await adminApi.get(`${endpoint}/getAll`);
      setLeads(res.data?.data || []);
    } catch (err) {
      setError(errorMessage(err, "Could not load these inquiries."));
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => {
    load();
  }, [load]);

  const setStatus = (id, status) =>
    setLeads((all) => all.map((lead) => (lead._id === id ? { ...lead, status } : lead)));

  const changeStatus = async (lead, status) => {
    setStatus(lead._id, status);
    try {
      await adminApi.patch(`${endpoint}/updateStatus/${lead._id}`, { status });
      toast.success(`${lead.name} marked as ${LEAD_STATUSES[status].label}`);
    } catch (err) {
      setStatus(lead._id, lead.status);
      toast.error(errorMessage(err, "Status was not changed"));
    }
  };

  const deleteLead = async () => {
    setDeleting(true);
    try {
      await adminApi.delete(`${endpoint}/delete/${toDelete._id}`);
      setLeads((all) => all.filter((lead) => lead._id !== toDelete._id));
      toast.success("Inquiry deleted");
      setToDelete(null);
    } catch (err) {
      toast.error(errorMessage(err, "Inquiry was not deleted"));
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    { accessorKey: "name", header: "Name" },
    { accessorKey: "number", header: "Mobile" },
    ...extraColumns.map(({ key, header, format }) => ({
      accessorKey: key,
      header,
      cell: ({ row }) => {
        const value = row.original[key];
        return <span className="capitalize">{format ? format(value) : value || "—"}</span>;
      },
    })),
    {
      accessorKey: "createdAt",
      header: "Received",
      cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString("en-IN"),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const lead = row.original;
        const status = LEAD_STATUSES[lead.status] ? lead.status : "new";
        return (
          <Select value={status} onValueChange={(next) => changeStatus(lead, next)}>
            <SelectTrigger
              aria-label={`Status of ${lead.name}`}
              className={`w-40 border-0 font-medium ${LEAD_STATUSES[status].className}`}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(LEAD_STATUSES).map(([value, { label, Icon }]) => (
                <SelectItem key={value} value={value}>
                  <Icon className="size-4" /> {label}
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
          <ContactActions name={row.original.name} phone={row.original.number} />
          <Button
            variant="destructive"
            size="icon"
            aria-label={`Delete inquiry from ${row.original.name}`}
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
      <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
      {error && <LoadError message={error} onRetry={load} />}
      <Card>
        <CardHeader>
          <CardTitle>{loading ? "Loading..." : `Inquiries (${leads.length})`}</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={leads}
            filterColumnId="name"
            filterPlaceholder="Search by name..."
          />
        </CardContent>
      </Card>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this inquiry?"
        description={`The inquiry from ${toDelete?.name} will be deleted permanently.`}
        confirmLabel="Yes, delete"
        busy={deleting}
        onConfirm={deleteLead}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
};

export default LeadInquiry;
