import { MessageCircle, Phone } from "lucide-react";
import { whatsappLink } from "@admin/lib/phone";

const LINK_CLASS =
  "flex size-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 hover:bg-emerald-100";

const ContactActions = ({ name, phone }) => {
  if (!phone) return null;
  return (
    <>
      <a href={`tel:${phone}`} aria-label={`Call ${name}`} title="Call" className={LINK_CLASS}>
        <Phone className="size-4" />
      </a>
      <a
        href={whatsappLink(phone)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`WhatsApp ${name}`}
        title="WhatsApp"
        className={LINK_CLASS}
      >
        <MessageCircle className="size-4" />
      </a>
    </>
  );
};

export default ContactActions;
