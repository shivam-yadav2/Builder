import CtaButton from "@/components/common/CtaButton";

const Content = () => (
  <section className="mb-8 flex justify-center bg-gray-50 p-6 md:p-12">
    <div className="grid w-full max-w-6xl grid-cols-1 gap-12">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-10">
        <h1 className="text-3xl font-bold text-[#001324] md:leading-snug lg:text-4xl">
          Your Trusted Partner for Real Estate and Construction Solutions
        </h1>
        <div>
          <p className="mb-8 text-sm leading-relaxed text-[#353535]">
            RSUS B2S Builders specializes in real estate and civil construction services, connecting
            buyers, sellers, tenants, and investors with tailored solutions. From building your
            dream home to securing profitable investments, we provide expert guidance every step of
            the way.
          </p>
          <CtaButton title="Explore Our Services" to="/#services" />
        </div>
      </div>
      <img
        src="/assets/img/about1.webp"
        alt="Modern houses"
        className="h-auto w-full rounded-xl shadow-lg"
      />
    </div>
  </section>
);

export default Content;
