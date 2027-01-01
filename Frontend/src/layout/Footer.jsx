import { NavLink } from "react-router-dom";
import { useSite } from "@/hooks/useSite";
import { formatPhone, phoneUrl, socialLinks } from "@/lib/company";

const LINKS = [
  ["/", "Home"],
  ["/about", "About Us"],
  ["/property", "Properties"],
  ["/projects", "Our Projects"],
  ["/gallery", "Sold Properties"],
  ["/contact", "Contact"],
  ["/privacy", "Privacy Policy"],
  ["/terms", "Terms of Service"],
];

const Footer = () => {
  const { business } = useSite();
  return (
    <footer className="bg-[#004e2e] text-white">
      <div className="container mx-auto grid gap-8 px-4 py-10 md:grid-cols-3">
        <div className="space-y-4">
          <img
            src="/assets/logo/logo.png"
            alt={business.name}
            loading="lazy"
            className="h-14 w-auto object-contain"
          />
          <ul className="flex flex-wrap gap-2">
            {socialLinks(business).map(({ Icon, href, label }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex size-11 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20"
                >
                  <Icon className="size-5" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-4">
            {LINKS.map(([to, label]) => (
              <li key={to}>
                <NavLink
                  to={to}
                  className="flex min-h-11 items-center text-gray-100 hover:text-white hover:underline md:min-h-9"
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <address className="space-y-1 text-gray-100 not-italic">
          <p>{[business.address, business.region].filter(Boolean).join(", ")}</p>
          {business.phone && (
            <a href={phoneUrl(business.phone)} className="flex min-h-11 items-center underline">
              {formatPhone(business.phone)}
            </a>
          )}
          {business.email && (
            <a
              href={`mailto:${business.email}`}
              className="flex min-h-11 items-center break-all underline"
            >
              {business.email}
            </a>
          )}
        </address>
      </div>
      <p className="border-t border-white/15 px-4 py-4 text-center text-sm text-gray-200">
        © {new Date().getFullYear()} {business.name}
      </p>
    </footer>
  );
};

export default Footer;
