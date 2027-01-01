import { useId } from "react";

const BOX =
  "w-full rounded-xl border-2 bg-white px-3 text-base text-gray-900 placeholder:text-gray-500 focus:border-emerald-700 focus:outline-none";

// Labelled box used in every admin form. 16px text stops iPhones from zooming in.
const Field = ({ label, hint, error, required, rows, suffix, options, onChange, ...input }) => {
  const id = useId();
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");
  const props = {
    id,
    "aria-describedby": described || undefined,
    "aria-invalid": Boolean(error),
    "aria-required": required,
    onChange: (event) => onChange(event.target.value),
    ...input,
  };
  const border = error ? "border-red-500" : "border-gray-300";

  const renderBox = () => {
    if (rows) return <textarea rows={rows} className={`${BOX} ${border} py-2.5`} {...props} />;
    if (options) {
      return (
        <select className={`${BOX} ${border} h-12`} {...props}>
          {options.map(([value, text]) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </select>
      );
    }
    return <input className={`${BOX} ${border} h-12`} {...props} />;
  };

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold text-gray-800">
        {label}
        {required && <span className="text-red-700"> *</span>}
      </label>
      {renderBox()}
      {suffix && <p className="mt-1 text-sm font-medium text-emerald-800">{suffix}</p>}
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-gray-600">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
};

export default Field;
