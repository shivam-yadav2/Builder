import { useState } from "react";
import LeadDialog from "@/components/forms/LeadDialog";
import { CONSTRUCTION_FORM } from "@/components/forms/leadForms";
import CtaButton from "./CtaButton";

const ConstructionEnquiry = ({ title = "Get Free Quote", theme = "white" }) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <CtaButton title={title} theme={theme} onClick={() => setOpen(true)} />
      <LeadDialog
        open={open}
        onOpenChange={setOpen}
        title="Construction Enquiry"
        description="Tell us about your project and our team will call you."
        form={CONSTRUCTION_FORM}
      />
    </>
  );
};

export default ConstructionEnquiry;
