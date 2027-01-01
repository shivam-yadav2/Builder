import { useState } from "react";
import { MapPin, Calendar, Award, Home, BadgeCheck, ArrowUpRight, Quote } from "lucide-react";
import Media from "@/components/common/Media";
import ShowcaseLightbox from "@/components/common/ShowcaseLightbox";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useShowcase } from "@/hooks/useShowcase";
import Layout from "@/layout/Layout";

const Gallery = () => {
  const { items: gallery, status } = useShowcase("sold");
  const [active, setActive] = useState(null);
  usePageMeta("Sold Properties", "Properties sold by RSUS B2S Builders and Constructions.");

  return (
    <Layout>
      <div className="min-h-screen bg-white">
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-br from-emerald-800 via-emerald-700 to-emerald-600">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
            <div className="absolute -left-10 bottom-0 h-80 w-80 rounded-full bg-emerald-300/20 blur-3xl" />
            <div
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
                backgroundSize: "28px 28px",
              }}
            />
          </div>

          <div className="relative mx-auto max-w-7xl px-6 py-20 sm:py-24">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm text-emerald-200 backdrop-blur">
              <Award className="h-4 w-4" />
              Our Track Record
            </div>
            <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-[1.1] text-white sm:text-5xl md:text-6xl">
              Properties we've <span className="text-emerald-400">sold</span> &amp; dreams we've
              delivered.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/70 sm:text-lg">
              A portfolio of real deals successfully closed for our clients — proof of our
              commitment to getting the right outcome, every time.
            </p>

            {gallery.length > 0 && (
              <div className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
                <div>
                  <p className="text-3xl font-bold text-white">{gallery.length}+</p>
                  <p className="text-sm text-white/60">Properties Sold</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-white">100%</p>
                  <p className="text-sm text-white/60">Verified Deals</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-white">Happy</p>
                  <p className="text-sm text-white/60">Clients</p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Grid */}
        <section className="mx-auto max-w-7xl px-6 py-16">
          {status === "loading" ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="animate-pulse overflow-hidden rounded-3xl border">
                  <div className="h-64 bg-gray-100" />
                  <div className="space-y-3 p-5">
                    <div className="h-5 w-2/3 rounded bg-gray-100" />
                    <div className="h-4 w-1/2 rounded bg-gray-100" />
                    <div className="h-6 w-1/3 rounded bg-gray-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : status === "error" ? (
            <p role="alert" className="py-24 text-center text-gray-700">
              We could not load this page. Please check your connection and reload.
            </p>
          ) : gallery.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50">
                <Home className="h-9 w-9 text-emerald-700" />
              </div>
              <h3 className="mt-6 text-2xl font-semibold text-gray-800">
                Success stories coming soon
              </h3>
              <p className="mt-2 max-w-md text-gray-600">
                We're adding our recently sold properties. Check back shortly to see our work.
              </p>
            </div>
          ) : (
            <>
              <div className="mb-10 flex items-end justify-between">
                <div>
                  <h2 className="text-3xl font-bold text-gray-900">Sold Properties</h2>
                  <p className="mt-1 text-gray-600">
                    {gallery.length} {gallery.length === 1 ? "property" : "properties"} successfully
                    sold
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {gallery.map((item, index) => (
                  <article
                    key={item._id}
                    className="group relative cursor-pointer overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm transition-all duration-500 hover:-translate-y-1.5 hover:shadow-2xl"
                    style={{ animation: `fadeUp 0.5s ease ${index * 70}ms both` }}
                  >
                    {/* Covers the whole card, so a click anywhere opens it. */}
                    <button
                      type="button"
                      aria-label={`View ${item.name}`}
                      onClick={() => setActive(item)}
                      className="absolute inset-0 z-10 cursor-pointer rounded-3xl outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-emerald-400"
                    />
                    <div className="relative h-64 overflow-hidden">
                      <Media
                        path={item.images?.[0]}
                        alt={item.name}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

                      {/* SOLD badge */}
                      <span className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-red-700 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white shadow-lg">
                        <BadgeCheck className="h-3.5 w-3.5" /> Sold
                      </span>

                      <div className="absolute right-4 top-4 flex h-10 w-10 translate-y-1 items-center justify-center rounded-full bg-white/95 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                        <ArrowUpRight className="h-5 w-5 text-gray-900" />
                      </div>

                      <div className="absolute inset-x-0 bottom-0 p-5">
                        <h3 className="text-xl font-bold text-white drop-shadow line-clamp-1">
                          {item.name}
                        </h3>
                        <p className="mt-1 flex items-center gap-1 text-sm text-white/85">
                          <MapPin className="h-3.5 w-3.5" /> {item.location}
                        </p>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between px-5 py-4">
                      <div>
                        <p className="text-[11px] uppercase tracking-wide text-gray-600">
                          Sold for
                        </p>
                        <p className="text-lg font-bold text-emerald-700">{item.sold_price}</p>
                      </div>
                      {item.sold_date && (
                        <span className="flex items-center gap-1.5 text-sm text-gray-600">
                          <Calendar className="h-4 w-4" />
                          {new Date(item.sold_date).toLocaleDateString("en-IN", {
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </section>

        {active && (
          <ShowcaseLightbox item={active} onClose={() => setActive(null)}>
            <div className="rounded-2xl bg-emerald-50 p-5">
              <p className="text-xs uppercase tracking-wide text-emerald-800">Sold Price</p>
              <p className="text-3xl font-bold text-emerald-700">{active.sold_price}</p>
              {active.sold_date && (
                <p className="mt-1 flex items-center gap-1.5 text-sm text-emerald-800">
                  <Calendar className="h-4 w-4" />
                  Sold on {new Date(active.sold_date).toLocaleDateString()}
                </p>
              )}
            </div>

            {active.description && (
              <div>
                <h4 className="mb-1 text-sm font-semibold text-gray-900">About this property</h4>
                <p className="text-sm leading-relaxed text-gray-600">{active.description}</p>
              </div>
            )}

            <div className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-white p-4">
              <Quote className="h-5 w-5 shrink-0 text-emerald-700" />
              <p className="text-sm text-gray-600">
                Successfully sold — another happy client and a deal closed with complete
                transparency.
              </p>
            </div>
          </ShowcaseLightbox>
        )}

        <style>{`
          @keyframes fadeUp {
            from { opacity: 0; transform: translateY(16px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .line-clamp-1 {
            display: -webkit-box;
            -webkit-line-clamp: 1;
            -webkit-box-orient: vertical;
            overflow: hidden;
          }
        `}</style>
      </div>
    </Layout>
  );
};

export default Gallery;
