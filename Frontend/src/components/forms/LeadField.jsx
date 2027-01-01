import { useId } from "react";

const INPUT_TYPES = { phone: "tel", email: "email", number: "number", text: "text" };
const AUTOCOMPLETE = { name: "name", email: "email", number: "tel", phone: "tel" };

const baseClass =
  "w-full rounded-xl border-2 bg-gray-50 px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-500 transition-colors focus:bg-white focus:outline-none focus:ring-4 sm:py-3 sm:text-base";

// A labelled input with its error message, connected for screen readers.
const LeadField = ({ field, value, error, onChange }) => {
  const id = useId();
  const { name, label, kind = "text", placeholder, options, rows, Icon } = field;

  const shared = {
    id,
    name,
    value,
    placeholder,
    onChange: (event) => onChange(name, event.target.value),
    "aria-required": true,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${id}-error` : undefined,
    className: `${baseClass} ${Icon ? "pl-10" : ""} ${
      error
        ? "border-red-400 focus:border-red-600 focus:ring-red-200"
        : "border-gray-200 hover:border-emerald-300 focus:border-emerald-700 focus:ring-emerald-200"
    }`,
  };

  const renderControl = () => {
    if (options) {
      return (
        <select {...shared}>
          <option value="">Please choose</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      );
    }
    if (rows) return <textarea {...shared} rows={rows} maxLength={2000} />;
    return (
      <input
        {...shared}
        type={INPUT_TYPES[kind]}
        autoComplete={AUTOCOMPLETE[name]}
        {...(kind === "number" ? { min: 1, step: "any", inputMode: "decimal" } : {})}
      />
    );
  };

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-gray-700">
        {label} *
      </label>
      <div className="relative">
        {Icon && (
          <Icon
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-emerald-700"
          />
        )}
        {renderControl()}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
};

export default LeadField;
