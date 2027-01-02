import adminApi from "./api";

const inr = (value) => (value ? `₹${Number(value).toLocaleString("en-IN")}` : "");
const sqft = (value) => (value ? `${Number(value).toLocaleString("en-IN")} sq ft` : "");

// Keep in step with backend/src/constants/leads.js.
const LEAD_STATUSES = [
  ["new", "New"],
  ["contacted", "Contacted"],
  ["interested", "Interested"],
  ["converted", "Converted"],
  ["lost", "Lost"],
  ["fake", "Fake"],
];

const filterKind = (endpoint, label, details) => ({
  label,
  url: `${endpoint}/getAll`,
  statuses: LEAD_STATUSES,
  phone: (lead) => lead.number,
  details,
  setStatus: (id, status) => adminApi.patch(`${endpoint}/updateStatus/${id}`, { status }),
  remove: (id) => adminApi.delete(`${endpoint}/delete/${id}`),
});

// Everything that differs between the four kinds of enquiry.
export const LEAD_KINDS = {
  general: {
    label: "Message",
    url: "/enquiry/get-enquiry",
    statuses: [
      ["New", "New"],
      ["Contacted", "Contacted"],
      ["Closed", "Closed"],
    ],
    phone: (lead) => lead.phone,
    details: (lead) => [lead.message, inr(lead.budget), lead.email],
    setStatus: (id, status) => adminApi.post("/enquiry/update-status", { id, status }),
    remove: (id) => adminApi.post("/enquiry/delete-enquiry", { id }),
  },
  construction: filterKind("/constructionFilter", "Construction", (lead) => [
    lead.location,
    lead.plotArea && `Plot ${sqft(lead.plotArea)}`,
    lead.constructionArea && `Build ${sqft(lead.constructionArea)}`,
    inr(lead.budget),
  ]),
  sales: filterKind("/sellFilter", "Buy", (lead) => [
    lead.type === "land" ? "Land" : "House",
    lead.location,
    sqft(lead.area),
    inr(lead.budget),
  ]),
  rent: filterKind("/rentFilter", "Rent", (lead) => [
    lead.propertyType,
    lead.location,
    inr(lead.budget),
  ]),
};

// Every enquiry in one shape, newest first. `failed` names lists that did not load.
export const fetchAllLeads = async () => {
  const kinds = Object.entries(LEAD_KINDS);
  const results = await Promise.allSettled(kinds.map(([, { url }]) => adminApi.get(url)));
  const leads = [];
  const failed = [];
  results.forEach((result, index) => {
    const [kind, { label, phone, details, statuses }] = kinds[index];
    if (result.status === "rejected") {
      failed.push(label);
      return;
    }
    for (const lead of result.value.data?.data || []) {
      leads.push({
        id: lead._id,
        kind,
        name: lead.name,
        phone: String(phone(lead) ?? ""),
        details: details(lead).filter(Boolean),
        status: lead.status || statuses[0][0],
        createdAt: lead.createdAt,
      });
    }
  });
  leads.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return { leads, failed };
};

export const isNew = (lead) => lead.status.toLowerCase() === "new";

export const timeAgo = (date) => {
  const minutes = Math.round((Date.now() - new Date(date)) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)} hr ago`;
  const days = Math.floor(minutes / (24 * 60));
  if (days < 7) return days === 1 ? "Yesterday" : `${days} days ago`;
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};
