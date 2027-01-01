import { Building2, Globe, Home, Images, Inbox, Star } from "lucide-react";

export const NAV = [
  { to: "/dashboard", label: "Home", Icon: Home, end: true },
  { to: "/dashboard/enquiries", label: "Enquiries", Icon: Inbox, badge: true },
  { to: "/dashboard/all_property", label: "Properties", Icon: Building2 },
  { to: "/dashboard/gallery", label: "Photos", Icon: Images },
  { to: "/dashboard/testimonials", label: "Reviews", Icon: Star },
  { to: "/dashboard/website", label: "Google & Website", Icon: Globe },
];
