import { useEffect, useState } from "react";
import api from "@/lib/api";

// category: "sold" | "construction"
export const useShowcase = (category) => {
  const [state, setState] = useState({ items: [], status: "loading" });

  useEffect(() => {
    let active = true;
    api
      .get("/gallery/get-all", { params: { category } })
      .then((res) => active && setState({ items: res.data?.data || [], status: "ready" }))
      .catch(() => active && setState({ items: [], status: "error" }));
    return () => {
      active = false;
    };
  }, [category]);

  return state;
};
