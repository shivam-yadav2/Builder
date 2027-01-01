import { useEffect, useState } from "react";

const WIDE = "(min-width: 1024px)";
const MEDIUM = "(min-width: 640px)";

const readColumns = () => {
  if (window.matchMedia(WIDE).matches) return 4;
  return window.matchMedia(MEDIUM).matches ? 3 : 2;
};

const useColumnCount = () => {
  const [count, setCount] = useState(readColumns);
  useEffect(() => {
    const queries = [WIDE, MEDIUM].map((query) => window.matchMedia(query));
    const update = () => setCount(readColumns());
    queries.forEach((query) => query.addEventListener("change", update));
    return () => queries.forEach((query) => query.removeEventListener("change", update));
  }, []);
  return count;
};

// Brick-style grid where every photo keeps its own shape. Items are dealt out
// across the columns in turn, so the newest ones stay in the top row.
const Masonry = ({ items, getKey, renderItem }) => {
  const count = useColumnCount();
  const columns = Array.from({ length: count }, () => []);
  items.forEach((item, index) => columns[index % count].push({ item, index }));

  return (
    <div className="flex items-start gap-3 sm:gap-4">
      {columns.map((column, number) => (
        <div key={number} className="flex min-w-0 flex-1 flex-col gap-3 sm:gap-4">
          {column.map(({ item, index }) => (
            <div key={getKey(item)}>{renderItem(item, index)}</div>
          ))}
        </div>
      ))}
    </div>
  );
};

export default Masonry;
