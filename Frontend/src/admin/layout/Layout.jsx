import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";
import { Outlet, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import BottomDock from "@admin/components/BottomDock";
import LoadError from "@admin/components/LoadError";
import SideMenu from "@admin/components/SideMenu";
import { useAdminManifest } from "@admin/hooks/useInstall";
import { LeadsContext, useLeadStore } from "@admin/hooks/useLeads";
import adminApi, { errorMessage } from "@admin/lib/api";
import { isNew } from "@admin/lib/leads";
import { logout as endSession, removeOldCookies } from "@admin/lib/session";
import { Toaster } from "@/components/ui/sonner";
import { usePageMeta } from "@/hooks/usePageMeta";

const useOnline = () => {
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  return online;
};

// Mounted only after login, because it loads the enquiries.
const Shell = ({ admin, onLogout }) => {
  const store = useLeadStore();
  const online = useOnline();
  const newLeads = store.leads.filter(isNew).length;

  return (
    <LeadsContext.Provider value={store}>
      <div className="flex min-h-screen bg-gray-50">
        <SideMenu email={admin.email} newLeads={newLeads} onLogout={onLogout} />
        <main className="min-w-0 flex-1 px-4 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-[calc(1rem+env(safe-area-inset-top))] lg:px-8 lg:pb-10 lg:pt-6">
          {!online && (
            <p
              role="status"
              className="mb-4 flex items-center gap-2 rounded-xl bg-amber-100 p-3 font-medium text-amber-950"
            >
              <WifiOff className="size-5" /> No internet. Changes will not be saved.
            </p>
          )}
          <Outlet />
        </main>
        <BottomDock newLeads={newLeads} onLogout={onLogout} />
      </div>
      <Toaster position="top-center" />
    </LeadsContext.Provider>
  );
};

export default function Layout() {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState(null);
  const [error, setError] = useState("");
  usePageMeta({ title: "Admin | RSUS B2S Builders", hidden: true });
  useAdminManifest();

  // Nothing in the admin panel is shown until the server confirms the login.
  useEffect(() => {
    removeOldCookies();
    adminApi
      .get("/admin/me")
      .then((res) => setAdmin(res.data.data))
      .catch((err) => {
        if (err.response?.status === 401) navigate("/admin", { replace: true });
        else setError(errorMessage(err));
      });
  }, [navigate]);

  const logout = async () => {
    try {
      await endSession();
      navigate("/admin", { replace: true });
    } catch (err) {
      toast.error(errorMessage(err, "Could not log out. Please try again."));
    }
  };

  if (error) {
    return (
      <main className="mx-auto max-w-lg p-6 pt-24">
        <LoadError message={error} onRetry={() => window.location.reload()} />
      </main>
    );
  }
  if (!admin) {
    return (
      <p role="status" className="flex min-h-screen items-center justify-center text-gray-700">
        Opening...
      </p>
    );
  }
  return <Shell admin={admin} onLogout={logout} />;
}
