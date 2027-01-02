const RealEstateLanding = ({ onStart }) => (
  <section
    className="relative bg-emerald-900 bg-cover bg-center"
    style={{ backgroundImage: "url('/assets/img/bgsec.webp')" }}
  >
    <div className="absolute inset-0 bg-black/55" />
    <div className="relative mx-auto flex max-w-3xl flex-col items-center gap-5 px-4 py-14 text-center text-white sm:py-20">
      <h2 className="text-3xl font-bold sm:text-4xl">Build Your Dream Home</h2>
      <p className="sm:text-lg">
        Share your plot size and budget. Our construction team will call you.
      </p>
      <button
        type="button"
        onClick={onStart}
        className="min-h-12 rounded-xl bg-white px-8 font-semibold text-[#004e2e] shadow-lg hover:bg-emerald-50"
      >
        Get a free quote
      </button>
    </div>
  </section>
);

export default RealEstateLanding;
