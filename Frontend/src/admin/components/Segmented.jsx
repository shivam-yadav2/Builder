// A row of choices where exactly one is picked. Easier on a phone than a menu.
const Segmented = ({ label, options, value, onChange, disabled }) => (
  <div role="group" aria-label={label} className="flex flex-wrap gap-1 rounded-xl bg-gray-100 p-1">
    {options.map(([key, text]) => (
      <button
        key={key}
        type="button"
        disabled={disabled}
        aria-pressed={value === key}
        onClick={() => onChange(key)}
        className={`min-h-11 flex-1 whitespace-nowrap rounded-lg px-3 text-sm font-medium transition-colors disabled:cursor-not-allowed ${
          value === key ? "bg-white text-emerald-800 shadow-sm" : "text-gray-700"
        }`}
      >
        {text}
      </button>
    ))}
  </div>
);

export default Segmented;
