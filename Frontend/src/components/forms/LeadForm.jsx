import { Loader2, Send } from "lucide-react";
import { useLeadForm } from "@/hooks/useLeadForm";
import LeadField from "./LeadField";

const LeadForm = ({
  form,
  gridClass = "sm:grid-cols-2",
  submitLabel = "Submit Enquiry",
  onSuccess,
}) => {
  const { values, errors, isSubmitting, setValue, handleSubmit } = useLeadForm({
    ...form,
    onSuccess,
  });

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className={`grid grid-cols-1 gap-4 sm:gap-5 ${gridClass}`}>
        {form.fields.map((field) => (
          <div key={field.name} className={field.wide ? "col-span-full" : undefined}>
            <LeadField
              field={field}
              value={values[field.name]}
              error={errors[field.name]}
              onChange={setValue}
            />
          </div>
        ))}
      </div>

      {/* Hidden from people. Bots that fill it in are ignored by the server. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mx-auto mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 min-h-12 px-8 font-semibold text-white shadow-lg transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-64"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="size-5 animate-spin" /> Sending...
          </>
        ) : (
          <>
            {submitLabel} <Send className="size-4" />
          </>
        )}
      </button>
    </form>
  );
};

export default LeadForm;
