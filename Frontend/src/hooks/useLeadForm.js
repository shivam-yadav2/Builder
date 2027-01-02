import { useRef, useState } from "react";
import toast from "react-hot-toast";
import api, { errorMessage } from "@/lib/api";
import { toPayload, validateFields } from "@/lib/validate";

const emptyValues = (fields) => Object.fromEntries(fields.map(({ name }) => [name, ""]));

// State, checks and sending for every public form. Success is shown only after
// the server has accepted the lead.
export const useLeadForm = ({ endpoint, fields, successMessage, onSuccess }) => {
  const [values, setValues] = useState(() => emptyValues(fields));
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const sending = useRef(false); // stops a double-click before React re-renders

  const setValue = (name, value) => {
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: "" }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (sending.current) return;
    const form = event.currentTarget;

    const found = validateFields(fields, values);
    setErrors(found);
    const firstInvalid = fields.find(({ name }) => found[name]);
    if (firstInvalid) {
      form.querySelector(`[name="${firstInvalid.name}"]`)?.focus();
      return;
    }

    sending.current = true;
    setIsSubmitting(true);
    try {
      const payload = toPayload(fields, values);
      await api.post(endpoint, { ...payload, website: form.elements.website?.value || "" });
      toast.success(successMessage, { duration: 5000 });
      setValues(emptyValues(fields));
      onSuccess?.(payload);
    } catch (error) {
      toast.error(errorMessage(error), { duration: 6000 });
    } finally {
      sending.current = false;
      setIsSubmitting(false);
    }
  };

  return { values, errors, isSubmitting, setValue, handleSubmit };
};
