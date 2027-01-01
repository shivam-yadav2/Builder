import { Mail, MapPin, MessageSquare, Phone } from "lucide-react";
import LeadForm from "@/components/forms/LeadForm";
import { CONTACT_FORM } from "@/components/forms/leadForms";
import { COMPANY, SOCIAL_LINKS } from "@/lib/company";

const CONTACTS = [
  { Icon: MapPin, href: COMPANY.mapLink, text: `${COMPANY.address}, ${COMPANY.region}` },
  { Icon: Phone, href: COMPANY.phoneLink, text: COMPANY.phone },
  { Icon: MessageSquare, href: COMPANY.whatsappLink, text: `${COMPANY.whatsapp} (WhatsApp)` },
  { Icon: Mail, href: COMPANY.emailLink, text: COMPANY.email },
];

const ContactSection = () => (
  <section
    id="contact-section"
    className="relative scroll-mt-20 bg-gray-800 bg-cover bg-center"
    style={{ backgroundImage: "url('/assets/img/bgcon.webp')" }}
  >
    <div className="absolute inset-0 bg-black/60" />
    <div className="relative mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-10 sm:px-6 lg:grid-cols-7 lg:gap-16 lg:px-8 lg:py-16">
      <div className="space-y-8 text-white lg:col-span-3">
        <div>
          <h2 className="mb-2 text-2xl font-bold sm:text-3xl lg:text-4xl">
            Ready for Construction of Your Home?
          </h2>
          <p className="sm:text-lg">We are here to bring your vision to life.</p>
        </div>

        <ul className="space-y-4">
          {CONTACTS.map(({ Icon, href, text }) => (
            <li key={href}>
              <a
                href={href}
                {...(href.startsWith("http")
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className="flex items-start gap-3 text-sm font-medium hover:underline sm:text-base"
              >
                <Icon className="mt-1 size-4 shrink-0" /> {text}
              </a>
            </li>
          ))}
        </ul>

        <ul className="flex flex-wrap gap-3">
          {SOCIAL_LINKS.map(({ Icon, href, label }) => (
            <li key={label}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="block rounded-lg bg-white/15 p-2.5 transition-colors hover:bg-white/30"
              >
                <Icon className="size-5" />
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="relative overflow-hidden rounded-2xl bg-white p-6 sm:p-8 lg:col-span-4">
        <h3 className="mb-5 text-xl font-bold text-emerald-800 sm:text-2xl">
          Get in Touch with Us
        </h3>
        <LeadForm form={CONTACT_FORM} submitLabel="Send Message" />
      </div>
    </div>
  </section>
);

export default ContactSection;
