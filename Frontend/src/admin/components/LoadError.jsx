import { Button } from "@/components/ui/button";

const LoadError = ({ message, onRetry }) => (
  <div
    role="alert"
    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-300 bg-red-50 p-4 text-red-800"
  >
    {message}
    <Button variant="outline" onClick={onRetry} className="min-h-11">
      Try again
    </Button>
  </div>
);

export default LoadError;
