// Older records store one comma-separated string and newer ones a list.
const toItems = (items) =>
  (items || [])
    .flatMap((item) => String(item).split(","))
    .map((item) => item.trim())
    .filter(Boolean);

const TagList = ({ title, items, emptyMessage }) => {
  const list = toItems(items);
  return (
    <section className="mt-4 rounded-2xl border border-gray-300 p-4 sm:p-6">
      <h2 className="pb-4 text-xl font-semibold sm:text-2xl">{title}</h2>
      {list.length ? (
        <ul className="grid list-inside list-disc grid-cols-1 gap-2 text-sm font-semibold text-gray-700 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : (
        <p className="text-gray-600">{emptyMessage}</p>
      )}
    </section>
  );
};

export default TagList;
