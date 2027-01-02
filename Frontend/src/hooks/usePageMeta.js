import { useEffect } from "react";
import { API_BASE_URL } from "@/lib/api";
import { PAGES } from "@/lib/pages";
import { useSite } from "./useSite";

const setMeta = (attribute, name, content) => {
  let tag = document.head.querySelector(`meta[${attribute}="${name}"]`);
  if (!content) {
    tag?.remove();
    return;
  }
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attribute, name);
    document.head.append(tag);
  }
  tag.setAttribute("content", content);
};

const setCanonical = (href) => {
  let tag = document.head.querySelector('link[rel="canonical"]');
  if (!href) {
    tag?.remove();
    return;
  }
  if (!tag) {
    tag = document.createElement("link");
    tag.rel = "canonical";
    document.head.append(tag);
  }
  tag.href = href;
};

const setStructuredData = (data) => {
  document.getElementById("structured-data")?.remove();
  if (!data) return;
  const script = document.createElement("script");
  script.type = "application/ld+json";
  script.id = "structured-data";
  script.textContent = JSON.stringify(data);
  document.head.append(script);
};

// Sets what Google and shared links show for a page.
//   page: key from PAGES. An admin's own title and description win.
//   hidden: keeps the page out of search results.
export const usePageMeta = ({ page, title, description, image, hidden, data }) => {
  const { business, seo, pages } = useSite();
  const saved = pages?.[page] || {};
  const builtIn = PAGES[page] || {};

  const finalTitle = saved.title || title || builtIn.title || business.name;
  const finalDescription = saved.description || description || builtIn.description;
  const finalHidden = Boolean(hidden || saved.hidden);
  const finalImage = image || (seo.shareImage && `${API_BASE_URL}/${seo.shareImage}`);
  const json = data ? JSON.stringify(data) : "";

  useEffect(() => {
    const url = seo.siteUrl ? `${seo.siteUrl}${window.location.pathname}` : "";
    document.title = finalTitle;
    setMeta("name", "description", finalDescription);
    setMeta("name", "robots", finalHidden ? "noindex" : "");
    setCanonical(finalHidden ? "" : url);
    setMeta("property", "og:title", finalTitle);
    setMeta("property", "og:description", finalDescription);
    setMeta("property", "og:type", "website");
    setMeta("property", "og:url", url);
    setMeta("property", "og:image", finalImage);
    setMeta("name", "twitter:card", finalImage ? "summary_large_image" : "summary");
    setStructuredData(json && JSON.parse(json));
  }, [finalTitle, finalDescription, finalHidden, finalImage, seo.siteUrl, json]);
};
