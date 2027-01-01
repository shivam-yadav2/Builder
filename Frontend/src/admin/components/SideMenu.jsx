import { ExternalLink, LogOut } from "lucide-react";
import { NavLink } from "react-router-dom";
import { NAV } from "@admin/lib/nav";

const ROW = "flex min-h-11 items-center gap-3 rounded-xl px-3 font-medium";

// Computer navigation. Phones and tablets use BottomDock.
const SideMenu = ({ email, newLeads, onLogout }) => (
  <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r bg-white p-4 lg:flex">
    <img src="/logo.png" alt="RSUS B2S" className="mx-auto mb-6 h-16 w-auto object-contain" />
    <nav aria-label="Main" className="flex-1 space-y-1">
      {NAV.map(({ to, end, label, Icon, badge }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            `${ROW} ${isActive ? "bg-emerald-100 text-emerald-900" : "text-gray-800 hover:bg-gray-100"}`
          }
        >
          <Icon className="size-5" /> {label}
          {badge && newLeads > 0 && (
            <span className="ml-auto rounded-full bg-red-700 px-2 text-xs font-bold leading-5 text-white">
              {newLeads}
            </span>
          )}
        </NavLink>
      ))}
    </nav>
    <p className="truncate px-3 pb-2 text-xs text-gray-600">{email}</p>
    <a
      href="/"
      target="_blank"
      rel="noopener noreferrer"
      className={`${ROW} text-gray-800 hover:bg-gray-100`}
    >
      <ExternalLink className="size-5" /> Open website
    </a>
    <button type="button" onClick={onLogout} className={`${ROW} text-red-700 hover:bg-red-50`}>
      <LogOut className="size-5" /> Log out
    </button>
  </aside>
);

export default SideMenu;
