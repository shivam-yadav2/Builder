import { MessageCircle, Phone } from "lucide-react";
import { useSite } from "@/hooks/useSite";
import { phoneUrl, whatsappUrl } from "@/lib/company";
import Footer from "./Footer";
import Navbar from "./Navbar";

const BAR_BUTTON =
  "flex min-h-12 flex-1 items-center justify-center gap-2 font-semibold text-white";

// whatsappText: first message for the WhatsApp button, such as which property
// the visitor is asking about.
const Layout = ({ children, whatsappText }) => {
  const { business } = useSite();
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-gray-900"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main">{children}</main>
      <div className="max-md:pb-12">
        <Footer />
      </div>

      {/* On phones, calling and WhatsApp are always one tap away. */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_10px_rgba(0,0,0,0.15)] md:hidden print:hidden">
        {business.phone && (
          <a href={phoneUrl(business.phone)} className={`${BAR_BUTTON} bg-[#004e2e]`}>
            <Phone className="size-5" /> Call
          </a>
        )}
        {business.whatsapp && (
          <a
            href={whatsappUrl(business.whatsapp, whatsappText || `Hello ${business.name}`)}
            target="_blank"
            rel="noopener noreferrer"
            className={`${BAR_BUTTON} bg-green-700`}
          >
            <MessageCircle className="size-5" /> WhatsApp
          </a>
        )}
      </div>
    </>
  );
};

export default Layout;
