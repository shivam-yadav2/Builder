import { MoveRight } from "lucide-react";
import { Link } from "react-router-dom";

const THEMES = {
  white: "bg-white text-[#001324] shadow-lg hover:bg-gray-50",
  green: "bg-[#015231] text-white shadow-lg hover:bg-[#006b3f]",
};

// Renders a link when `to` is given, and a button otherwise.
const CtaButton = ({ title, to, onClick, theme = "green" }) => {
  const Tag = to ? Link : "button";
  const props = to ? { to } : { type: "button", onClick };
  return (
    <Tag
      {...props}
      className={`group flex w-fit items-center gap-3 rounded-2xl px-6 py-3 font-semibold tracking-wide transition-all duration-300 hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300 ${THEMES[theme]}`}
    >
      {title}
      <MoveRight className="size-4 transition-transform group-hover:translate-x-1" />
    </Tag>
  );
};

export default CtaButton;
