// action: "add" | "update" | "delete"
export const listingUrl = (type, action) => {
  const kind = type === "Land" ? "land" : "home";
  return `/${kind}/${action}-${kind}`;
};

export const detailUrl = (type) => (type === "Land" ? "/land/land-detail" : "/home/home-detail");

const DRAFT_KEY = "propertyDraft";

// Keeps a half-typed new property, so a phone call or closed app loses nothing.
// Photos cannot be kept this way.
export const draft = {
  read: () => {
    try {
      return JSON.parse(localStorage.getItem(DRAFT_KEY));
    } catch {
      return null;
    }
  },
  save: (values) => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(values));
    } catch {
      // Storage is blocked. The form still works.
    }
  },
  clear: () => {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // Nothing was stored.
    }
  },
};
