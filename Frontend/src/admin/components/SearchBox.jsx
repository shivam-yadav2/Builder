import { Search } from "lucide-react";

const SearchBox = ({ value, onChange, placeholder }) => (
  <label className="relative block flex-1">
    <span className="sr-only">{placeholder}</span>
    <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-gray-600" />
    <input
      type="search"
      value={value}
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
      className="h-12 w-full rounded-xl border-2 border-gray-200 bg-white pl-10 pr-3 text-base placeholder:text-gray-600 focus:border-emerald-700 focus:outline-none"
    />
  </label>
);

export default SearchBox;
