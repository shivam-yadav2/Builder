// Spreadsheet apps run cells that start with these characters as formulas, and
// enquiry text is written by strangers, so an apostrophe makes them plain text.
const escapeCell = (value) => {
  const text = String(value ?? "").replace(/\r?\n/g, " ");
  const safe = /^[=+\-@\t]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
};

export const toCsv = (headers, rows) =>
  [headers, ...rows].map((row) => row.map(escapeCell).join(",")).join("\n");

export const downloadCsv = (name, headers, rows) => {
  // The first character tells Excel the file is UTF-8, so ₹ and Hindi text work.
  const blob = new Blob(["\uFEFF", toCsv(headers, rows)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};
