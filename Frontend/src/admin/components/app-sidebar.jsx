import {
  BookOpen,
  Building2,
  Frame,
  Home as HomeIcon,
  Image as ImageIcon,
  Plus,
  Wrench,
  Quote,
} from "lucide-react";
import { NavProjects } from "@admin/components/nav-projects";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarRail,
} from "@/components/ui/sidebar";
import { useEffect, useState } from "react";
import { fetchAllLeads } from "@admin/lib/leads";

const data = {
  projects: [
    {
      title: "Admin Dashboard",
      url: "/dashboard",
      icon: Frame,
    },
  ],
  Pages: [
    {
      title: "All Properties",
      url: "/dashboard/all_property",
      icon: Building2,
    },
    {
      title: "Add Property",
      url: "/dashboard/add_property",
      icon: Plus,
    },
    {
      title: "Showcase",
      url: "/dashboard/gallery",
      icon: ImageIcon,
    },
    {
      title: "Testimonials",
      url: "/dashboard/testimonials",
      icon: Quote,
    },
  ],
  Enquiry: [
    {
      title: "General Inquiry",
      url: "/dashboard/general_inquiry",
      icon: BookOpen,
    },
    {
      title: "Sales Inquiry",
      url: "/dashboard/sales_inquiry",
      icon: HomeIcon,
    },
    {
      title: "Rent Inquiry",
      url: "/dashboard/rent_inquiry",
      icon: HomeIcon,
    },
    {
      title: "Construction Inquiry",
      url: "/dashboard/construction_inquiry",
      icon: Wrench,
    },
  ],
};

export function AppSidebar({ onLogout, ...props }) {
  const [newLeads, setNewLeads] = useState([]);

  // Each enquiry page shows how many leads nobody has handled yet.
  useEffect(() => {
    let active = true;
    fetchAllLeads().then(({ leads }) => active && setNewLeads(leads.filter((lead) => lead.isNew)));
    return () => {
      active = false;
    };
  }, []);

  const enquiryItems = data.Enquiry.map((item) => ({
    ...item,
    badge: newLeads.filter((lead) => lead.path === item.url).length,
  }));

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarContent>
        <SidebarGroup>
          <img
            src="/logo.png"
            alt="RSUS B2S"
            className="mx-auto h-auto w-full max-w-[160px] object-contain p-2 group-data-[collapsible=icon]:max-w-[40px] group-data-[collapsible=icon]:p-0"
          />
        </SidebarGroup>
        <NavProjects title="Dashboard" projects={data.projects} />
        <NavProjects title="Pages" projects={data.Pages} />
        <NavProjects title="Enquiries" projects={enquiryItems} />
      </SidebarContent>
      <SidebarFooter>
        <button
          type="button"
          onClick={onLogout}
          className="rounded-md bg-red-700 px-3 py-2 text-sm font-semibold text-white hover:bg-red-800 group-data-[collapsible=icon]:hidden"
        >
          Logout
        </button>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
