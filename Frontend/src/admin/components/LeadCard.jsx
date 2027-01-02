import { MessageCircle, Phone, Trash2 } from "lucide-react";
import { isNew, LEAD_KINDS, timeAgo } from "@admin/lib/leads";
import { formatPhone, phoneUrl, whatsappUrl } from "@/lib/company";

const ACTION =
  "flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl text-sm font-semibold";

const LeadCard = ({ lead, onStatus, onDelete }) => {
  const { label, statuses } = LEAD_KINDS[lead.kind];
  return (
    <article
      aria-label={`Enquiry from ${lead.name}`}
      className={`flex flex-col gap-3 rounded-2xl border bg-white p-4 ${
        isNew(lead) ? "border-l-4 border-l-emerald-700" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-lg font-semibold text-gray-900">{lead.name}</h3>
          <p className="text-sm text-gray-600">
            {label} · {timeAgo(lead.createdAt)}
          </p>
        </div>
        <select
          aria-label={`Status of ${lead.name}`}
          value={lead.status}
          onChange={(event) => onStatus(lead, event.target.value)}
          className={`h-11 rounded-xl border-0 px-3 text-base font-medium ${
            isNew(lead) ? "bg-emerald-100 text-emerald-900" : "bg-gray-100 text-gray-800"
          }`}
        >
          {statuses.map(([value, text]) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </select>
      </div>

      <p className="whitespace-pre-line break-words text-gray-800">
        {lead.details.map((detail, index) => (
          <span key={index}>
            {index > 0 && " · "}
            {detail}
          </span>
        ))}
      </p>

      <div className="mt-auto flex gap-2">
        <a href={phoneUrl(lead.phone)} className={`${ACTION} bg-[#004e2e] text-white`}>
          <Phone className="size-4" />
          <span className="truncate">{formatPhone(lead.phone)}</span>
        </a>
        <a
          href={whatsappUrl(lead.phone, `Hello ${lead.name}, `)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`WhatsApp ${lead.name}`}
          className={`${ACTION} max-w-14 bg-green-700 text-white`}
        >
          <MessageCircle className="size-5" />
        </a>
        <button
          type="button"
          aria-label={`Delete enquiry from ${lead.name}`}
          onClick={() => onDelete(lead)}
          className={`${ACTION} max-w-11 text-gray-600 hover:bg-red-50 hover:text-red-700`}
        >
          <Trash2 className="size-5" />
        </button>
      </div>
    </article>
  );
};

export default LeadCard;
