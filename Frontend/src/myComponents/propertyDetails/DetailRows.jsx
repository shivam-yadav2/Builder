const hasValue = (value) => value !== null && value !== undefined && value !== "";

// Label and value pairs in two columns. Empty values are left out.
const DetailRows = ({ rows }) => (
  <dl className="grid grid-cols-1 gap-x-12 gap-y-2 text-sm sm:grid-cols-2 sm:text-base">
    {rows
      .filter(([, value]) => hasValue(value))
      .map(([label, value]) => (
        <div key={label} className="flex justify-between gap-4">
          <dt className="font-semibold">{label}</dt>
          <dd className="text-right">{value}</dd>
        </div>
      ))}
  </dl>
);

export default DetailRows;
