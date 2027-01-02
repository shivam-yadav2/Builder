import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { errorMessage } from "@admin/lib/api";
import { fetchAllLeads, LEAD_KINDS } from "@admin/lib/leads";

export const LeadsContext = createContext(null);
export const useLeads = () => useContext(LeadsContext);

const REFRESH_AFTER = 30 * 1000;

// One list of enquiries shared by the menu badge, dashboard and enquiry page.
// It reloads when the app is opened again, so new enquiries show by themselves.
export const useLeadStore = () => {
  const [state, setState] = useState({ leads: [], failed: [], loading: true });
  const loadedAt = useRef(0);

  const reload = useCallback(async () => {
    loadedAt.current = Date.now();
    const result = await fetchAllLeads();
    setState({ ...result, loading: false });
  }, []);

  useEffect(() => {
    reload();
    const onVisible = () => {
      const stale = Date.now() - loadedAt.current > REFRESH_AFTER;
      if (document.visibilityState === "visible" && stale) reload();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [reload]);

  const change = (id, update) =>
    setState((now) => ({
      ...now,
      leads: now.leads.flatMap((l) => (l.id === id ? update(l) : [l])),
    }));

  const setStatus = async (lead, status) => {
    change(lead.id, (item) => [{ ...item, status }]);
    try {
      await LEAD_KINDS[lead.kind].setStatus(lead.id, status);
      toast.success("Saved");
    } catch (error) {
      change(lead.id, (item) => [{ ...item, status: lead.status }]);
      toast.error(errorMessage(error, "Status was not changed"));
    }
  };

  // Returns true when the enquiry is gone.
  const remove = async (lead) => {
    try {
      await LEAD_KINDS[lead.kind].remove(lead.id);
      change(lead.id, () => []);
      toast.success("Deleted");
      return true;
    } catch (error) {
      toast.error(errorMessage(error, "It was not deleted"));
      return false;
    }
  };

  return { ...state, reload, setStatus, remove };
};
