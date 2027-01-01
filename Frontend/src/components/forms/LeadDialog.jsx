import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import LeadForm from "./LeadForm";

const LeadDialog = ({ open, onOpenChange, title, description, form, submitLabel, onSuccess }) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent
      data-lenis-prevent
      className="max-h-[92vh] max-w-lg overflow-y-auto bg-white text-gray-900 sm:max-w-xl"
    >
      <DialogHeader>
        <DialogTitle className="text-xl font-bold text-[#004e2e] sm:text-2xl">{title}</DialogTitle>
        <DialogDescription className="text-gray-600">{description}</DialogDescription>
      </DialogHeader>
      <LeadForm
        form={form}
        submitLabel={submitLabel}
        onSuccess={(payload) => {
          onOpenChange(false);
          onSuccess?.(payload);
        }}
      />
    </DialogContent>
  </Dialog>
);

export default LeadDialog;
