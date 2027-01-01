import { Label } from "@/components/ui/label";

// Label with an optional required mark and a short hint below it.
const FieldLabel = ({ children, htmlFor, required, hint }) => (
  <div className="mb-1.5">
    <Label htmlFor={htmlFor} className="font-medium text-gray-800">
      {children}
      {required && <span className="ml-0.5 text-red-600">*</span>}
    </Label>
    {hint && <p className="mt-0.5 text-xs text-gray-600">{hint}</p>}
  </div>
);

export default FieldLabel;
