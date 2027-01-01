import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from "recharts";
import {
  Building2,
  CheckCircle2,
  Inbox,
  IndianRupee,
  Plus,
  Image as ImageIcon,
  Quote,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import api from "@/lib/api";
import { formatINR, getPrice } from "@/lib/price";
import ContactActions from "@admin/components/ContactActions";
import LoadError from "@admin/components/LoadError";
import adminApi from "@admin/lib/api";
import { fetchAllLeads } from "@admin/lib/leads";

const monthKey = (d) => `${d.getFullYear()}-${d.getMonth()}`;
const isThisMonth = (s) => {
  const d = new Date(s);
  const n = new Date();
  return d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth();
};
const isLastMonth = (s) => {
  const d = new Date(s);
  const n = new Date();
  const lm = new Date(n.getFullYear(), n.getMonth() - 1, 1);
  return d.getFullYear() === lm.getFullYear() && d.getMonth() === lm.getMonth();
};

const STATUS_COLORS = { Available: "#10b981", Pending: "#f59e0b", Sold: "#ef4444" };

const StatCard = ({ icon: Icon, label, value, sub, delta, accent }) => (
  <Card className="overflow-hidden">
    <CardContent className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-600">{label}</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{value}</p>
          {sub && <p className="mt-0.5 text-xs text-gray-600">{sub}</p>}
        </div>
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${accent}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      {delta != null && (
        <div className="mt-3 flex items-center gap-1 text-xs font-medium">
          {delta >= 0 ? (
            <TrendingUp className="h-3.5 w-3.5 text-emerald-700" />
          ) : (
            <TrendingDown className="h-3.5 w-3.5 text-red-500" />
          )}
          <span className={delta >= 0 ? "text-emerald-700" : "text-red-500"}>
            {delta >= 0 ? "+" : ""}
            {delta}
          </span>
          <span className="text-gray-600">vs last month</span>
        </div>
      )}
    </CardContent>
  </Card>
);

const AdminDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [properties, setProperties] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [failed, setFailed] = useState([]);

  const load = useCallback(async () => {
    setLoading(true);
    const [propertyResult, galleryResult, leads] = await Promise.all([
      adminApi.get("/admin/get-all-properties").catch(() => null),
      api.get("/gallery/get-all").catch(() => null),
      fetchAllLeads(),
    ]);
    setProperties(propertyResult?.data?.data || []);
    setGallery(galleryResult?.data?.data || []);
    setEnquiries(leads.leads);
    setFailed([
      ...(propertyResult ? [] : ["Properties"]),
      ...(galleryResult ? [] : ["Showcase"]),
      ...leads.failed,
    ]);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // ---- Metrics ----
  const totalProperties = properties.length;
  const available = properties.filter((p) => p.status === "Available").length;
  const newEnquiries = enquiries.filter((e) => e.isNew).length;
  // Rentals are left out, because their price is rent and not a sale value.
  const portfolioValue = properties
    .filter((p) => p.status === "Available" && p.propertyType !== "rent")
    .reduce((sum, p) => sum + getPrice(p).total, 0);

  const propsThisMonth = properties.filter((p) => isThisMonth(p.createdAt)).length;
  const propsLastMonth = properties.filter((p) => isLastMonth(p.createdAt)).length;
  const enqThisMonth = enquiries.filter((e) => isThisMonth(e.createdAt)).length;
  const enqLastMonth = enquiries.filter((e) => isLastMonth(e.createdAt)).length;

  const soldItems = gallery.filter((g) => g.category !== "construction");
  const constructionItems = gallery.filter((g) => g.category === "construction");

  // Enquiries per month (last 6)
  const now = new Date();
  const monthBuckets = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    monthBuckets.push({
      key: monthKey(d),
      label: d.toLocaleString("en", { month: "short" }),
      Enquiries: 0,
    });
  }
  enquiries.forEach((e) => {
    const b = monthBuckets.find((m) => m.key === monthKey(new Date(e.createdAt)));
    if (b) b.Enquiries += 1;
  });

  // Properties by status (pie)
  const statusData = ["Available", "Pending", "Sold"]
    .map((s) => ({ name: s, value: properties.filter((p) => p.status === s).length }))
    .filter((d) => d.value > 0);

  const recentEnquiries = enquiries.slice(0, 5);

  const quickActions = [
    { to: "/dashboard/add_property", label: "Add Property", icon: Plus, accent: "bg-blue-600" },
    { to: "/dashboard/gallery", label: "Add Showcase", icon: ImageIcon, accent: "bg-emerald-700" },
    {
      to: "/dashboard/testimonials",
      label: "Add Testimonial",
      icon: Quote,
      accent: "bg-amber-500",
    },
    {
      to: "/dashboard/general_inquiry",
      label: "View Enquiries",
      icon: Inbox,
      accent: "bg-purple-600",
    },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-xl bg-gray-100" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome back 👋</h1>
        <p className="text-sm text-gray-600">Here's what's happening across your business.</p>
      </div>

      {failed.length > 0 && (
        <LoadError message={`Could not load: ${failed.join(", ")}.`} onRetry={load} />
      )}

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {quickActions.map((a) => (
          <Link
            key={a.to}
            to={a.to}
            className="group flex items-center gap-3 rounded-xl border bg-white p-4 transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <span
              className={`flex h-10 w-10 items-center justify-center rounded-lg text-white ${a.accent}`}
            >
              <a.icon className="h-5 w-5" />
            </span>
            <span className="text-sm font-medium text-gray-800">{a.label}</span>
            <ArrowUpRight className="ml-auto h-4 w-4 text-gray-300 transition-colors group-hover:text-gray-600" />
          </Link>
        ))}
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Building2}
          label="Total Properties"
          value={totalProperties}
          sub={`${available} available`}
          delta={propsThisMonth - propsLastMonth}
          accent="bg-blue-50 text-blue-600"
        />
        <StatCard
          icon={Inbox}
          label="New Enquiries"
          value={newEnquiries}
          sub={`${enquiries.length} total leads`}
          delta={enqThisMonth - enqLastMonth}
          accent="bg-purple-50 text-purple-600"
        />
        <StatCard
          icon={IndianRupee}
          label="Portfolio Value"
          value={portfolioValue ? formatINR(portfolioValue) : "₹0"}
          sub="Available properties for sale"
          accent="bg-emerald-50 text-emerald-700"
        />
        <StatCard
          icon={CheckCircle2}
          label="Showcase Items"
          value={soldItems.length + constructionItems.length}
          sub={`${soldItems.length} sold · ${constructionItems.length} built`}
          accent="bg-amber-50 text-amber-600"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Enquiries — last 6 months</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthBuckets} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} />
                  <Tooltip cursor={{ fill: "#f8fafc" }} />
                  <Bar dataKey="Enquiries" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={44} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Properties by status</CardTitle>
          </CardHeader>
          <CardContent>
            {statusData.length === 0 ? (
              <p className="py-16 text-center text-sm text-gray-600">No properties yet</p>
            ) : (
              <>
                <div className="h-48 w-full" aria-hidden="true">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart accessibilityLayer={false}>
                      <Pie
                        rootTabIndex={-1}
                        data={statusData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={50}
                        outerRadius={75}
                        paddingAngle={3}
                      >
                        {statusData.map((entry) => (
                          <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || "#94a3b8"} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-2 space-y-1">
                  {statusData.map((s) => (
                    <div key={s.name} className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 text-gray-600">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ background: STATUS_COLORS[s.name] }}
                        />
                        {s.name}
                      </span>
                      <span className="font-semibold text-gray-900">{s.value}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent enquiries */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Recent Enquiries</CardTitle>
          <Link
            to="/dashboard/general_inquiry"
            className="text-sm font-medium text-emerald-700 hover:underline"
          >
            View all
          </Link>
        </CardHeader>
        <CardContent>
          {recentEnquiries.length === 0 ? (
            <div className="flex flex-col items-center py-10 text-center">
              <Inbox className="h-8 w-8 text-gray-300" />
              <p className="mt-2 text-sm text-gray-600">No enquiries yet</p>
            </div>
          ) : (
            <ul className="divide-y">
              {recentEnquiries.map((e) => (
                <li key={e.id} className="flex items-center gap-3 py-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-800">
                    {e.name?.[0]?.toUpperCase() || "?"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-gray-900">{e.name}</p>
                    <p className="truncate text-xs text-gray-600">
                      <Link to={e.path} className="underline">
                        {e.source}
                      </Link>{" "}
                      · {e.note || e.phone}
                    </p>
                  </div>
                  <Badge
                    className={`capitalize ${e.isNew ? "bg-blue-100 text-blue-900" : "bg-gray-100 text-gray-800"}`}
                  >
                    {e.status}
                  </Badge>
                  <div className="hidden items-center gap-1.5 sm:flex">
                    <ContactActions name={e.name} phone={e.phone} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboard;
