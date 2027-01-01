const PHONE = /^\+?\d{10,15}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const cleanPhone = (value) => String(value ?? "").replace(/[\s().-]/g, "");

const checks = {
  text: (value, label) => (value.trim() ? "" : `${label} is required`),
  phone: (value) =>
    PHONE.test(cleanPhone(value)) ? "" : "Enter a valid phone number, such as 98765 43210",
  email: (value) => (EMAIL.test(value.trim()) ? "" : "Enter a valid email address"),
  number: (value, label) => (Number(value) > 0 ? "" : `${label} must be more than 0`),
};

// Returns { fieldName: message } for every field that needs attention.
export const validateFields = (fields, values) => {
  const errors = {};
  for (const { name, label, kind = "text" } of fields) {
    const message = checks[kind](String(values[name] ?? ""), label);
    if (message) errors[name] = message;
  }
  return errors;
};

export const toPayload = (fields, values) =>
  Object.fromEntries(
    fields.map(({ name, kind }) => {
      const value = values[name];
      if (kind === "number") return [name, Number(value)];
      if (kind === "phone") return [name, cleanPhone(value)];
      return [name, String(value).trim()];
    })
  );
