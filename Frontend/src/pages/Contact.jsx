import { Mail, MapPin, MessageSquare, Phone } from "lucide-react";
import LeadForm from "@/components/forms/LeadForm";
import { CONTACT_FORM } from "@/components/forms/leadForms";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useSite } from "@/hooks/useSite";
import Layout from "@/layout/Layout";
import { formatPhone, phoneUrl, socialLinks, whatsappUrl } from "@/lib/company";
import { businessData } from "@/lib/structuredData";

const Contact = () => {
  const { business, seo } = useSite();
  usePageMeta({ page: "contact", data: businessData(business, seo.siteUrl) });

  const contacts = [
    business.phone && {
      label: "Call",
      Icon: Phone,
      text: formatPhone(business.phone),
      href: phoneUrl(business.phone),
    },
    business.whatsapp && {
      label: "WhatsApp",
      Icon: MessageSquare,
      text: formatPhone(business.whatsapp),
      href: whatsappUrl(business.whatsapp, `Hello ${business.name}`),
    },
    business.email && {
      label: "Email",
      Icon: Mail,
      text: business.email,
      href: `mailto:${business.email}`,
    },
    business.address && {
      label: "Visit",
      Icon: MapPin,
      text: business.address,
      href: business.mapLink || undefined,
    },
  ].filter(Boolean);

  return (
    <Layout>
      <section className="bg-[#004e2e] px-4 py-10 text-white sm:py-14">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-3xl font-bold sm:text-4xl">Talk to us</h1>
          <p className="mt-2 text-white/90">
            {business.hours ? `We are available ${business.hours}.` : "We are happy to help."}
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-5 lg:py-12">
        <div className="space-y-6 lg:col-span-2">
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-1">
            {contacts.map(({ label, Icon, text, href }) => (
              <li key={label}>
                <a
                  href={href}
                  {...(href?.startsWith("http")
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className="flex h-full flex-col gap-2 rounded-2xl border-2 border-gray-200 p-4 transition-colors hover:border-emerald-700 lg:flex-row lg:items-center lg:gap-4"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                    <Icon className="size-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold text-gray-900">{label}</span>
                    <span className="block break-words text-sm text-gray-600">{text}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <ul className="flex flex-wrap gap-3" aria-label="Social media">
            {socialLinks(business).map(({ label, href, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex size-11 items-center justify-center rounded-xl bg-gray-100 text-gray-800 hover:bg-emerald-100"
                >
                  <Icon className="size-5" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <section className="relative overflow-hidden rounded-2xl border p-5 shadow-sm sm:p-8 lg:col-span-3">
          <h2 className="mb-5 text-xl font-bold sm:text-2xl">Send us a message</h2>
          <LeadForm form={CONTACT_FORM} submitLabel="Send Message" />
        </section>
      </div>
    </Layout>
  );
};

export default Contact;
