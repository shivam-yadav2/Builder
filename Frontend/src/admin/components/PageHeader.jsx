const PageHeader = ({ title, children }) => (
  <div className="flex min-h-11 flex-wrap items-center justify-between gap-3">
    <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
    {children}
  </div>
);

export default PageHeader;
