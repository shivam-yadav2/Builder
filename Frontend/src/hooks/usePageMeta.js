import { useEffect } from "react";
import { COMPANY } from "@/lib/company";

// Gives each page its own browser title and search description.
export const usePageMeta = (title, description) => {
  useEffect(() => {
    document.title = title ? `${title} | RSUS B2S Builders` : COMPANY.name;
    if (description) {
      document.querySelector('meta[name="description"]')?.setAttribute("content", description);
    }
  }, [title, description]);
};
