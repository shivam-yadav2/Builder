import { Sparkles } from "lucide-react";
import LeadForm from "@/components/forms/LeadForm";
import { CONSTRUCTION_FORM } from "@/components/forms/leadForms";

const RealEstateLanding = () => (
  <section
    className="relative overflow-hidden bg-emerald-800 bg-cover bg-center"
    style={{ backgroundImage: "url('/assets/img/bgsec.webp')" }}
  >
    <div className="absolute inset-0 bg-black/45" />
    <div className="container relative mx-auto px-4 py-10 sm:px-6 sm:py-16">
      <div className="mb-8 text-center text-white sm:mb-12">
        <p className="mx-auto mb-4 flex w-fit items-center gap-2 rounded-full bg-black/30 px-4 py-1.5 text-sm font-medium">
          <Sparkles className="size-4 text-yellow-300" /> Build with us
        </p>
        <h2 className="text-3xl font-bold sm:text-4xl lg:text-5xl">Build Your Dream Home</h2>
        <p className="mx-auto mt-4 max-w-2xl sm:text-lg">
          Share your requirements and our construction team will contact you
        </p>
      </div>
      <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl bg-white p-5 shadow-2xl sm:p-8">
        <h3 className="mb-6 text-center text-xl font-bold text-gray-900 sm:text-2xl">
          Construction Enquiry Form
        </h3>
        <LeadForm form={CONSTRUCTION_FORM} gridClass="md:grid-cols-2 lg:grid-cols-3" />
      </div>
    </div>
  </section>
);

export default RealEstateLanding;
