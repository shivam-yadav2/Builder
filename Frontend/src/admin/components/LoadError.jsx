import { Button } from "@/components/ui/button";

const LoadError = ({ message, onRetry }) => (
  <div
    role="alert"
    className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-300 bg-red-50 p-4 text-red-800"
  >
    {message}
    <Button size="sm" variant="outline" onClick={onRetry}>
      Try again
    </Button>
  </div>
);

export default LoadError;
