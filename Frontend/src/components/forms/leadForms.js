import { Building, Home, IndianRupee, MapPin, Phone, Square, User } from "lucide-react";

const NAME = { name: "name", label: "Full Name", placeholder: "Enter your full name", Icon: User };
const PHONE_PLACEHOLDER = "e.g. 98765 43210";
const NUMBER = {
  name: "number",
  label: "Phone Number",
  kind: "phone",
  placeholder: PHONE_PLACEHOLDER,
  Icon: Phone,
};
const LOCATION = {
  name: "location",
  label: "Preferred Location",
  placeholder: "City, area or locality",
  Icon: MapPin,
};
const BUDGET = {
  name: "budget",
  label: "Budget (₹)",
  kind: "number",
  placeholder: "e.g. 5000000 for ₹50 lakh",
  Icon: IndianRupee,
};

export const CONSTRUCTION_FORM = {
  endpoint: "/constructionFilter/add",
  successMessage: "Enquiry sent! We will contact you soon about your construction project.",
  fields: [
    NAME,
    NUMBER,
    {
      name: "plotArea",
      label: "Plot Area (sq ft)",
      kind: "number",
      placeholder: "e.g. 2000",
      Icon: Square,
    },
    {
      name: "constructionArea",
      label: "Construction Area (sq ft)",
      kind: "number",
      placeholder: "e.g. 1500",
      Icon: Building,
    },
    LOCATION,
    BUDGET,
  ],
};

export const BUY_FORM = {
  endpoint: "/sellFilter/add",
  successMessage: "Enquiry sent! Here are the properties that match.",
  fields: [
    {
      name: "type",
      label: "Property Type",
      Icon: Home,
      options: [
        { value: "home", label: "Home" },
        { value: "land", label: "Land" },
      ],
    },
    LOCATION,
    { name: "area", label: "Area (sq ft)", kind: "number", placeholder: "e.g. 1200", Icon: Square },
    BUDGET,
    NAME,
    NUMBER,
  ],
};

export const CONTACT_FORM = {
  endpoint: "/enquiry/add-enquiry",
  successMessage: "Message sent! We will get back to you soon.",
  fields: [
    { ...NAME, Icon: undefined },
    { name: "email", label: "Email Address", kind: "email", placeholder: "you@example.com" },
    { ...BUDGET, label: "Project Budget (₹)", Icon: undefined },
    { ...NUMBER, name: "phone", Icon: undefined },
    {
      name: "message",
      label: "Project Details",
      placeholder: "Tell us what you need, where, and by when",
      rows: 4,
      wide: true,
    },
  ],
};
