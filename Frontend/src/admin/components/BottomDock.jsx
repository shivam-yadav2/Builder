import { useState } from "react";
import { ImagePlus, Menu, Plus, Star } from "lucide-react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { NAV } from "@admin/lib/nav";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

const ITEM = "relative flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium";
const ROW =
  "flex min-h-14 items-center gap-4 rounded-xl px-3 text-base font-medium text-gray-900 hover:bg-gray-100";
const ADD = [
  ["/dashboard/add_property", "Add property", Plus],
  ["/dashboard/gallery", "Upload construction photos", ImagePlus],
  ["/dashboard/testimonials?add=1", "Add client review", Star],
];

const Dock = ({ item, badge }) => {
  const { to, end, Icon, label } = item;
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) => `${ITEM} ${isActive ? "text-emerald-800" : "text-gray-600"}`}
    >
      <Icon className="size-6" />
      {label}
      {badge > 0 && (
        <span className="absolute left-1/2 top-1.5 ml-1 min-w-5 rounded-full bg-red-700 px-1 text-center text-xs font-bold text-white">
          {badge > 99 ? "99+" : badge}
        </span>
      )}
    </NavLink>
  );
};

// Phone and tablet navigation, within reach of the thumb.
const BottomDock = ({ newLeads, onLogout }) => {
  const [sheet, setSheet] = useState(""); // "add" | "more" | ""
  const close = () => setSheet("");
  const { pathname } = useLocation();
  // The property form has its own save button here.
  if (/\/(add|edit)_property/.test(pathname)) return null;
  const [home, enquiries, properties, ...rest] = NAV;

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <Dock item={home} />
      <Dock item={enquiries} badge={newLeads} />
      <button type="button" onClick={() => setSheet("add")} className={`${ITEM} text-gray-600`}>
        <span className="-mt-7 flex size-14 items-center justify-center rounded-full bg-emerald-800 text-white shadow-lg ring-4 ring-white">
          <Plus className="size-7" />
        </span>
        Add
      </button>
      <Dock item={properties} />
      <button type="button" onClick={() => setSheet("more")} className={`${ITEM} text-gray-600`}>
        <Menu className="size-6" />
        More
      </button>

      <Sheet open={Boolean(sheet)} onOpenChange={(open) => !open && close()}>
        <SheetContent
          side="bottom"
          className="rounded-t-3xl bg-white pb-[calc(1rem+env(safe-area-inset-bottom))]"
        >
          <SheetHeader className="pb-0">
            <SheetTitle>{sheet === "add" ? "What do you want to add?" : "More"}</SheetTitle>
            <SheetDescription className="sr-only">Choose one</SheetDescription>
          </SheetHeader>
          <div className="px-3">
            {(sheet === "add" ? ADD : rest.map(({ to, label, Icon }) => [to, label, Icon])).map(
              ([to, label, Icon]) => (
                <Link key={to} to={to} onClick={close} className={ROW}>
                  <span className="flex size-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
                    <Icon className="size-5" />
                  </span>
                  {label}
                </Link>
              )
            )}
            {sheet === "more" && (
              <>
                <a href="/" target="_blank" rel="noopener noreferrer" className={ROW}>
                  Open my website
                </a>
                <button type="button" onClick={onLogout} className={`${ROW} w-full text-red-700`}>
                  Log out
                </button>
              </>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </nav>
  );
};

export default BottomDock;
