// Roughly how a page looks in Google results.
const SearchPreview = ({ url, title, description }) => (
  <div className="rounded-xl border bg-white p-4" aria-label="Google preview" role="group">
    <p className="truncate text-xs text-gray-600">{url}</p>
    <p className="line-clamp-2 text-lg leading-snug text-[#1a0dab]">{title}</p>
    <p className="mt-1 line-clamp-2 text-sm text-gray-700">{description}</p>
  </div>
);

export default SearchPreview;
