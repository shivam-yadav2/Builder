import { Facebook, Instagram, Linkedin, MessageSquare, Twitter, Youtube } from "lucide-react";

// Used until an admin saves their own details under "Google & Website".
export const DEFAULT_BUSINESS = {
  name: "RSUS B2S Builders and Constructions",
  phone: "+917905216115",
  whatsapp: "+919559387028",
  email: "anujchauhan06059@gmail.com",
  address: "538ka/950 Shiv Lok, Triveni Nagar 3rd, Lucknow",
  region: "Uttar Pradesh, India",
  hours: "Monday to Friday, 8 AM to 6 PM",
  mapLink: "https://maps.app.goo.gl/kLkiByTNz9FSUEZF8?g_st=aw",
  facebook: "https://www.facebook.com/share/1BBt4E1Pxt/",
  instagram: "https://www.instagram.com/rsus.b2sbuilderandconstruction?igsh=aXUyZ2UxZmlyZ3ph",
  youtube: "https://youtube.com/@rsus.b2sbuildersandconstru712?si=FXH3tV05TeOwGh4R",
  twitter: "https://x.com/B2sRsus",
  linkedin: "https://www.linkedin.com/in/rsus-b2s-builder-s-and-construction-a7a453244",
};

const SOCIALS = [
  ["facebook", "Facebook", Facebook],
  ["instagram", "Instagram", Instagram],
  ["youtube", "YouTube", Youtube],
  ["twitter", "X (Twitter)", Twitter],
  ["linkedin", "LinkedIn", Linkedin],
];
const EXPLURGER = {
  label: "Explurger",
  Icon: MessageSquare,
  href: "https://app.explurger.com/dl/MXcZHuV263ZY2UrP8",
};

// +919559387028 becomes +91 95593 87028.
export const formatPhone = (phone = "") => {
  const digits = phone.replace(/\D/g, "").slice(-10);
  return digits.length === 10 ? `+91 ${digits.slice(0, 5)} ${digits.slice(5)}` : phone;
};

const withCountryCode = (phone = "") => {
  const digits = phone.replace(/\D/g, "");
  return digits.length === 10 ? `91${digits}` : digits;
};

export const whatsappUrl = (phone, text) =>
  `https://wa.me/${withCountryCode(phone)}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const phoneUrl = (phone) => `tel:+${withCountryCode(phone)}`;

export const socialLinks = (business) => [
  ...SOCIALS.filter(([key]) => business[key]).map(([key, label, Icon]) => ({
    label,
    Icon,
    href: business[key],
  })),
  EXPLURGER,
];
