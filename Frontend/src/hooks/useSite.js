import { useEffect, useState } from "react";
import api from "@/lib/api";
import { DEFAULT_BUSINESS } from "@/lib/company";

const STORAGE_KEY = "site";
const EMPTY = { business: {}, seo: {}, pages: {} };
const listeners = new Set();
let request = null;

const readStored = () => {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(STORAGE_KEY)) };
  } catch {
    return EMPTY;
  }
};
let current = readStored();

// Shares new settings with every open component, and remembers them so the next
// visit starts with the right phone number and titles.
export const setSite = (site) => {
  current = { ...EMPTY, ...site };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Storage is blocked. The settings still apply to this visit.
  }
  listeners.forEach((listener) => listener(current));
};

const load = () => {
  request ??= api
    .get("/site")
    .then((res) => setSite(res.data.data))
    .catch(() => {
      request = null; // the built-in details are shown, and the next page tries again
    });
};

const withDefaults = (site) => {
  const saved = Object.entries(site.business || {}).filter(([, value]) => value);
  // After the first save, an emptied box means "do not show this".
  const business = saved.length
    ? {
        ...Object.fromEntries(Object.keys(DEFAULT_BUSINESS).map((key) => [key, ""])),
        ...Object.fromEntries(saved),
      }
    : DEFAULT_BUSINESS;
  return { ...site, business: { ...business, name: business.name || DEFAULT_BUSINESS.name } };
};

export const useSite = () => {
  const [site, setLocal] = useState(current);
  useEffect(() => {
    listeners.add(setLocal);
    setLocal(current);
    load();
    return () => listeners.delete(setLocal);
  }, []);
  return withDefaults(site);
};
