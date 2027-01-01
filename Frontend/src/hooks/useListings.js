import { useCallback, useEffect, useState } from "react";
import api from "@/lib/api";

const FRESH_FOR = 60 * 1000;
let cached = null;
let loadedAt = 0;

// Shared by every page, so moving between pages does not download the same
// listings again. Nothing is requested until a page needs listings.
const loadListings = () => {
  if (!cached || Date.now() - loadedAt > FRESH_FOR) {
    loadedAt = Date.now();
    cached = Promise.all([api.get("/home/get-home"), api.get("/land/get-land")])
      .then((responses) =>
        responses
          .flatMap((response) => response.data?.data || [])
          .filter((listing) => listing.status === "Available")
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      )
      .catch((error) => {
        cached = null;
        throw error;
      });
  }
  return cached;
};

// status: "loading" | "ready" | "error"
export const useListings = () => {
  const [state, setState] = useState({ listings: [], status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setState((previous) => ({ ...previous, status: "loading" }));
    loadListings()
      .then((listings) => active && setState({ listings, status: "ready" }))
      .catch(() => active && setState({ listings: [], status: "error" }));
    return () => {
      active = false;
    };
  }, [attempt]);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);
  return { ...state, retry };
};
