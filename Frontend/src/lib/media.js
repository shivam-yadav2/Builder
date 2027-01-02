import { API_BASE_URL } from "./api";

export const PLACEHOLDER_IMAGE = "/assets/img/homeCard.webp";

export const mediaUrl = (path) => {
  if (!path) return PLACEHOLDER_IMAGE;
  return /^https?:\/\//.test(path) ? path : `${API_BASE_URL}/${path}`;
};

export const isVideo = (path) => /\.(mp4|webm|ogg)$/i.test(path || "");
