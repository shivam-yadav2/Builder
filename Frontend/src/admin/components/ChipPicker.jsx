import { useState } from "react";
import { Plus } from "lucide-react";

// Tap to pick common choices, or type your own.
const ChipPicker = ({ label, options, value, onChange }) => {
  const [text, setText] = useState("");
  const all = [...options, ...value.filter((item) => !options.includes(item))];

  const toggle = (item) =>
    onChange(value.includes(item) ? value.filter((other) => other !== item) : [...value, item]);
  const addOwn = () => {
    const item = text.trim();
    if (item && !value.includes(item)) onChange([...value, item]);
    setText("");
  };

  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold text-gray-800">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {all.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={value.includes(item)}
            onClick={() => toggle(item)}
            className={`min-h-11 rounded-full border-2 px-4 text-sm font-medium ${
              value.includes(item)
                ? "border-emerald-700 bg-emerald-700 text-white"
                : "border-gray-300 bg-white text-gray-800"
            }`}
          >
            {item}
          </button>
        ))}
        <span className="flex">
          <input
            value={text}
            aria-label={`Add your own: ${label}`}
            placeholder="Add your own"
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              addOwn();
            }}
            className="h-11 w-36 rounded-l-full border-2 border-r-0 border-gray-300 px-4 text-base placeholder:text-gray-500 focus:border-emerald-700 focus:outline-none"
          />
          <button
            type="button"
            onClick={addOwn}
            aria-label={`Add to ${label}`}
            className="flex size-11 items-center justify-center rounded-r-full bg-gray-200 text-gray-800"
          >
            <Plus className="size-4" />
          </button>
        </span>
      </div>
    </fieldset>
  );
};

export default ChipPicker;
