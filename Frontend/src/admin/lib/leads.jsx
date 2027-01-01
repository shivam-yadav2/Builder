import { AlertTriangle, Calendar, CheckCircle, Clock, Users, XCircle } from "lucide-react";
import adminApi from "./api";

// Keep in step with backend/src/constants/leads.js.
export const LEAD_STATUSES = {
  new: { label: "New Lead", className: "bg-amber-100 text-amber-900", Icon: Clock },
  contacted: { label: "Contacted", className: "bg-purple-100 text-purple-900", Icon: Users },
  interested: { label: "Interested", className: "bg-blue-100 text-blue-900", Icon: Calendar },
  converted: { label: "Converted", className: "bg-green-100 text-green-900", Icon: CheckCircle },
  lost: { label: "Lost", className: "bg-red-100 text-red-900", Icon: XCircle },
  fake: { label: "Fake", className: "bg-gray-100 text-gray-900", Icon: AlertTriangle },
};

const number = (value) => (value ? Number(value).toLocaleString("en-IN") : "—");

const LOCATION = { key: "location", header: "Location" };
const BUDGET = { key: "budget", header: "Budget (₹)", format: number };

export const LEAD_KINDS = {
  sales: {
    title: "Sales Inquiries",
    endpoint: "/sellFilter",
    path: "/dashboard/sales_inquiry",
    columns: [
      { key: "type", header: "Type" },
      LOCATION,
      { key: "area", header: "Area (sq ft)", format: number },
      BUDGET,
    ],
  },
  rent: {
    title: "Rent Inquiries",
    endpoint: "/rentFilter",
    path: "/dashboard/rent_inquiry",
    columns: [
      { key: "type", header: "Type" },
      { key: "propertyType", header: "Property Type" },
      LOCATION,
      BUDGET,
    ],
  },
  construction: {
    title: "Construction Inquiries",
    endpoint: "/constructionFilter",
    path: "/dashboard/construction_inquiry",
    columns: [
      LOCATION,
      { key: "plotArea", header: "Plot Area (sq ft)", format: number },
      { key: "constructionArea", header: "Construction Area (sq ft)", format: number },
      BUDGET,
    ],
  },
};

const GENERAL = { title: "General Inquiries", path: "/dashboard/general_inquiry" };

// Every kind of lead in one shape, for the dashboard and the menu badges.
// `failed` names the lists that could not be loaded.
export const fetchAllLeads = async () => {
  const sources = [
    { ...GENERAL, url: "/enquiry/get-enquiry" },
    ...Object.values(LEAD_KINDS).map((kind) => ({ ...kind, url: `${kind.endpoint}/getAll` })),
  ];
  const results = await Promise.allSettled(sources.map(({ url }) => adminApi.get(url)));

  const leads = [];
  const failed = [];
  results.forEach((result, index) => {
    const { title, path } = sources[index];
    if (result.status === "rejected") {
      failed.push(title);
      return;
    }
    for (const lead of result.value.data?.data || []) {
      leads.push({
        id: lead._id,
        name: lead.name,
        phone: String(lead.phone ?? lead.number ?? ""),
        note: lead.message || lead.location || lead.email || "",
        status: lead.status || "New",
        isNew: (lead.status || "new").toLowerCase() === "new",
        createdAt: lead.createdAt,
        source: title.replace(" Inquiries", ""),
        path,
      });
    }
  });
  leads.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return { leads, failed };
};
