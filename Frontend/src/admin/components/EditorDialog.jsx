import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// Pop-up form with a save button that is always in view.
const EditorDialog = ({ title, description, busy, onClose, onSubmit, children }) => (
  <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
    <DialogContent className="max-h-[92vh] max-w-xl gap-0 overflow-y-auto p-0 sm:max-w-xl">
      <DialogHeader className="p-4 pr-12 text-left sm:p-6 sm:pr-12">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      <form onSubmit={onSubmit} noValidate>
        <div className="space-y-4 px-4 pb-4 sm:px-6">{children}</div>
        <div className="sticky bottom-0 border-t bg-white p-4">
          <Button
            type="submit"
            disabled={busy}
            className="min-h-12 w-full bg-emerald-800 text-base hover:bg-emerald-900"
          >
            {busy && <Loader2 className="animate-spin" />} {busy ? "Saving..." : "Save"}
          </Button>
        </div>
      </form>
    </DialogContent>
  </Dialog>
);

export default EditorDialog;
