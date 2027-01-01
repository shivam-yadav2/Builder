import { AppSidebar } from "@admin/components/app-sidebar";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";
import AdminBottomDock from "@admin/components/AdminBottomDock";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { User, LogOut } from "lucide-react";
import { toast } from "sonner";
import LoadError from "@admin/components/LoadError";
import adminApi, { errorMessage } from "@admin/lib/api";
import { logout as endSession, removeOldCookies } from "@admin/lib/session";
import { usePageMeta } from "@/hooks/usePageMeta";

export default function Layout() {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState(null);
  const [error, setError] = useState("");
  usePageMeta("Admin");

  // Nothing in the admin panel is shown until the server confirms the login.
  useEffect(() => {
    removeOldCookies();
    adminApi
      .get("/admin/me")
      .then((res) => setAdmin(res.data.data))
      .catch((err) => {
        if (err.response?.status === 401) navigate("/admin", { replace: true });
        else setError(errorMessage(err));
      });
  }, [navigate]);

  const logout = async () => {
    try {
      await endSession();
      navigate("/admin", { replace: true });
    } catch (err) {
      toast.error(errorMessage(err, "Could not log out. Please try again."));
    }
  };

  if (error) {
    return (
      <main className="mx-auto max-w-lg p-6 pt-24">
        <LoadError message={error} onRetry={() => window.location.reload()} />
      </main>
    );
  }
  if (!admin) {
    return (
      <p role="status" className="flex min-h-screen items-center justify-center text-gray-700">
        Checking your login...
      </p>
    );
  }

  return (
    <SidebarProvider>
      <AppSidebar onLogout={logout} />
      <SidebarInset>
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b bg-white/90 px-3 shadow-sm backdrop-blur sm:px-5">
          <SidebarTrigger
            className="size-9 text-gray-600 sm:size-8"
            aria-label="Toggle navigation"
          />

          {/* Brand */}
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="RSUS B2S" className="h-9 w-auto object-contain sm:h-10" />
            <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Admin
            </span>
          </div>

          {/* Account menu */}
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Account menu"
              className="ml-auto flex items-center gap-2 rounded-full outline-none ring-emerald-500 focus-visible:ring-2"
            >
              <div className="hidden text-right leading-tight sm:block">
                <p className="text-sm font-medium text-gray-800">Administrator</p>
                <p className="max-w-[200px] truncate text-xs text-gray-600">{admin.email}</p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-700 text-white">
                <User className="h-5 w-5" />
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <p className="truncate font-medium">Administrator</p>
                <p className="truncate text-xs font-normal text-gray-600">{admin.email}</p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={logout} className="text-red-600 focus:text-red-600">
                <LogOut className="mr-2 h-4 w-4" /> Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        {/* Extra bottom padding on mobile so content clears the dock */}
        <div className="p-3 pb-24 sm:p-5 lg:pb-5">
          <Outlet />
          <Toaster />
        </div>
      </SidebarInset>
      {/* App-style bottom navigation (mobile only) */}
      <AdminBottomDock />
    </SidebarProvider>
  );
}
