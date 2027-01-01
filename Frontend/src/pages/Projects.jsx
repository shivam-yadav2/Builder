import { useMemo, useState } from "react";
import { MapPin, Building2, HardHat } from "lucide-react";
import Masonry from "@/components/common/Masonry";
import MasonryPhoto from "@/components/common/MasonryPhoto";
import PhotoViewer from "@/components/common/PhotoViewer";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useShowcase } from "@/hooks/useShowcase";
import Layout from "@/layout/Layout";

const PAGE_SIZE = 24;

const Projects = () => {
  const { items: projects, status } = useShowcase("construction");
  const [active, setActive] = useState(null); // position of the open photo
  const [visible, setVisible] = useState(PAGE_SIZE);
  // Every photo is its own tile, newest first.
  const photos = useMemo(
    () => projects.flatMap((project) => (project.images || []).map((path) => ({ path, project }))),
    [projects]
  );
  usePageMeta(
    "Our Projects",
    "Homes and buildings constructed by RSUS B2S Builders and Constructions."
  );

  return (
    <Layout>
      <div className="min-h-screen bg-white">
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-br from-emerald-800 via-emerald-700 to-emerald-600">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
            <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-emerald-300/20 blur-3xl" />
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
              <HardHat className="h-4 w-4" />
              Our Construction Portfolio
            </div>
            <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-[1.1] text-white sm:text-5xl md:text-6xl">
              Projects we've <span className="text-emerald-400">built</span> from the ground up.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/70 sm:text-lg">
              A showcase of the homes, villas and commercial spaces we've designed and constructed —
              built to last, finished with care.
            </p>
          </div>
        </section>

        {/* Grid */}
        <section className="mx-auto max-w-7xl px-6 py-16">
          {status === "loading" ? (
            <div
              role="status"
              aria-label="Loading photos"
              className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
            >
              {[...Array(8)].map((_, i) => (
                <div key={i} className="h-56 animate-pulse rounded-2xl bg-gray-100" />
              ))}
            </div>
          ) : status === "error" ? (
            <p role="alert" className="py-24 text-center text-gray-700">
              We could not load this page. Please check your connection and reload.
            </p>
          ) : photos.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50">
                <Building2 className="h-9 w-9 text-emerald-700" />
              </div>
              <h3 className="mt-6 text-2xl font-semibold text-gray-800">Projects coming soon</h3>
              <p className="mt-2 max-w-md text-gray-600">
                We're putting our latest construction projects together. Check back shortly to see
                our work.
              </p>
            </div>
          ) : (
            <>
              <h2 className="mb-8 text-3xl font-bold text-gray-900">Our Construction Work</h2>
              <Masonry
                items={photos.slice(0, visible)}
                getKey={(photo) => photo.path}
                renderItem={({ path, project }, index) => (
                  <button
                    type="button"
                    aria-label={`Open ${project.name || `construction photo ${index + 1}`}`}
                    onClick={() => setActive(index)}
                    className="group relative block w-full cursor-pointer overflow-hidden rounded-2xl text-left shadow-sm outline-none transition-shadow hover:shadow-xl focus-visible:ring-4 focus-visible:ring-emerald-500"
                  >
                    <MasonryPhoto path={path} alt={project.name || ""} />
                    {(project.name || project.location) && (
                      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-3 pt-10 text-white">
                        <span className="block truncate font-semibold">{project.name}</span>
                        {project.location && (
                          <span className="flex items-center gap-1 text-sm">
                            <MapPin className="size-3.5 shrink-0" />
                            <span className="truncate">{project.location}</span>
                          </span>
                        )}
                      </span>
                    )}
                  </button>
                )}
              />
              {photos.length > visible && (
                <div className="pt-10 text-center">
                  <button
                    type="button"
                    onClick={() => setVisible((count) => count + PAGE_SIZE)}
                    className="rounded-xl border-2 border-[#004e2e] px-6 py-3 font-semibold text-[#004e2e] hover:bg-emerald-50"
                  >
                    Show more photos
                  </button>
                </div>
              )}
            </>
          )}
        </section>

        {active !== null && (
          <PhotoViewer
            photos={photos}
            index={active}
            onChange={setActive}
            onClose={() => setActive(null)}
          />
        )}
      </div>
    </Layout>
  );
};

export default Projects;
