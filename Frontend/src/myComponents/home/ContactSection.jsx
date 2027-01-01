import { Mail, MapPin, MessageSquare, Phone } from "lucide-react";
import LeadForm from "@/components/forms/LeadForm";
import { CONTACT_FORM } from "@/components/forms/leadForms";
import { useSite } from "@/hooks/useSite";
import { formatPhone, phoneUrl, whatsappUrl } from "@/lib/company";

const ContactSection = () => {
  const { business } = useSite();
  const contacts = [
    [Phone, phoneUrl(business.phone), business.phone && formatPhone(business.phone)],
    [
      MessageSquare,
      whatsappUrl(business.whatsapp, `Hello ${business.name}`),
      business.whatsapp && `${formatPhone(business.whatsapp)} (WhatsApp)`,
    ],
    [Mail, `mailto:${business.email}`, business.email],
    [
      MapPin,
      business.mapLink || undefined,
      business.address && [business.address, business.region].filter(Boolean).join(", "),
    ],
  ].filter(([, , text]) => text);

  return (
    <section
      id="contact-section"
      className="relative scroll-mt-20 bg-gray-800 bg-cover bg-center"
      style={{ backgroundImage: "url('/assets/img/bgcon.webp')" }}
    >
      <div className="absolute inset-0 bg-black/60" />
      <div className="relative mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-7 lg:gap-16 lg:px-8 lg:py-16">
        <div className="text-white lg:col-span-3">
          <h2 className="text-2xl font-bold sm:text-3xl lg:text-4xl">How can we help?</h2>
          <p className="mt-2 sm:text-lg">Send your requirement and our team will call you.</p>
          <ul className="mt-6 hidden space-y-1 sm:block">
            {contacts.map(([Icon, href, text]) => (
              <li key={text}>
                <a href={href} className="flex items-start gap-3 py-2 font-medium hover:underline">
                  <Icon className="mt-1 size-4 shrink-0" /> {text}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative overflow-hidden rounded-2xl bg-white p-5 sm:p-8 lg:col-span-4">
          <LeadForm form={CONTACT_FORM} submitLabel="Send Message" />
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
