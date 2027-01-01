import CtaButton from "@/components/common/CtaButton";

const FootContact = () => (
  <section className="bg-[#F2FAFF] px-4 py-5 sm:px-6 lg:py-10">
    <div
      className="mx-auto flex min-h-56 max-w-5xl flex-col items-center justify-center gap-6 rounded-3xl bg-[#004e2e] bg-cover bg-center p-6 md:min-h-80"
      style={{
        backgroundImage:
          "linear-gradient(rgba(0,40,24,0.55), rgba(0,0,0,0.65)), url('/assets/img/about1.webp')",
      }}
    >
      <h2 className="text-center text-xl font-semibold leading-tight text-white md:text-4xl">
        Discover Properties That Match Your Lifestyle!
      </h2>
      <CtaButton title="Contact Us" to="/contact" theme="white" />
    </div>
  </section>
);

export default FootContact;
