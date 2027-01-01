import { lazy, Suspense } from "react";
import { Toaster } from "react-hot-toast";
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import ErrorBoundary from "./components/common/ErrorBoundary";
import Home from "./pages/Home";
import ScrollToTop from "./utils/ScrollTop";
import Smooth from "./utils/Smooth";

// Only the homepage is in the first download. Every other page, and the whole
// admin panel, is fetched when someone opens it.
const AboutUs = lazy(() => import("./pages/AboutUs"));
const Contact = lazy(() => import("./pages/Contact"));
const Gallery = lazy(() => import("./pages/Gallery"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Projects = lazy(() => import("./pages/Projects"));
const Properties = lazy(() => import("./pages/Properties"));
const PropertyDetailsPage = lazy(() => import("./pages/PropertyDetailsPage"));
const Terms = lazy(() => import("./pages/Terms"));

const AdminLayout = lazy(() => import("@admin/layout/Layout"));
const AdminLogin = lazy(() => import("@admin/pages/Login"));
const Dashboard = lazy(() => import("@admin/pages/Dashboard"));
const PropertyList = lazy(() => import("@admin/pages/PropertyList"));
const PropertyForm = lazy(() => import("@admin/pages/PropertyForm"));
const AdminGallery = lazy(() => import("@admin/pages/Gallery"));
const AdminTestimonials = lazy(() => import("@admin/pages/Testimonials"));
const Enquiries = lazy(() => import("@admin/pages/Enquiries"));
const Website = lazy(() => import("@admin/pages/Website"));

const PageLoader = () => (
  <div role="status" className="flex min-h-screen items-center justify-center">
    <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-t-2 border-emerald-700" />
    <span className="sr-only">Loading page</span>
  </div>
);

// Sends an old address to its new one and keeps the filters after the "?".
const KeepSearch = ({ to }) => <Navigate to={to + useLocation().search} replace />;

const PublicShell = () => (
  <Smooth>
    <Outlet />
  </Smooth>
);

const App = () => (
  <ErrorBoundary>
    <BrowserRouter>
      <ScrollToTop />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<PublicShell />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/property" element={<Properties />} />
            <Route path="/filtered-properties" element={<KeepSearch to="/property" />} />
            <Route path="/property-details" element={<Navigate to="/property" replace />} />
            <Route path="/property-details/:type/:id" element={<PropertyDetailsPage />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          <Route path="/admin" element={<AdminLogin />} />
          <Route path="/dashboard" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="all_property" element={<PropertyList />} />
            <Route path="add_property" element={<PropertyForm key="new" />} />
            <Route path="edit_property/:type/:id" element={<PropertyForm key="edit" />} />
            <Route path="gallery" element={<AdminGallery />} />
            <Route path="testimonials" element={<AdminTestimonials />} />
            <Route path="enquiries" element={<Enquiries />} />
            <Route path="website" element={<Website />} />
            {/* Addresses used by older bookmarks */}
            {["general_inquiry", "sales_inquiry", "rent_inquiry", "construction_inquiry"].map(
              (path) => (
                <Route
                  key={path}
                  path={path}
                  element={<Navigate to="/dashboard/enquiries" replace />}
                />
              )
            )}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
    <Toaster position="top-right" />
  </ErrorBoundary>
);

export default App;
