import { ChevronLeft, ChevronRight } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import Media from "./Media";

const ARROW_CLASS =
  "absolute top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-gray-900 shadow hover:bg-white disabled:opacity-30";

// Large view of one photo from a longer list. Arrow keys move between photos,
// and details appear only when the project has some.
const PhotoViewer = ({ photos, index, onChange, onClose }) => {
  const { path, project } = photos[index];
  const last = photos.length - 1;
  const details = [
    project.location,
    project.project_type,
    project.area,
    project.completed_date && `Completed ${new Date(project.completed_date).getFullYear()}`,
  ].filter(Boolean);

  const handleKeyDown = (event) => {
    if (event.target.tagName === "VIDEO") return; // the arrows seek the video there
    if (event.key === "ArrowLeft" && index > 0) onChange(index - 1);
    if (event.key === "ArrowRight" && index < last) onChange(index + 1);
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        data-lenis-prevent
        onKeyDown={handleKeyDown}
        className="max-h-[94vh] max-w-5xl gap-3 overflow-y-auto bg-white p-3 pt-12 text-gray-900 sm:max-w-5xl sm:p-4 sm:pt-12"
      >
        <div className="relative flex min-h-40 items-center justify-center overflow-hidden rounded-xl bg-gray-100">
          <Media
            key={path}
            path={path}
            alt={project.name || "Construction work"}
            className="max-h-[72vh] w-auto max-w-full object-contain"
            controls
            eager
          />
          <button
            type="button"
            aria-label="Previous photo"
            onClick={() => onChange(index - 1)}
            disabled={index === 0}
            className={`${ARROW_CLASS} left-3`}
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            aria-label="Next photo"
            onClick={() => onChange(index + 1)}
            disabled={index === last}
            className={`${ARROW_CLASS} right-3`}
          >
            <ChevronRight className="size-5" />
          </button>
        </div>
        <div>
          <DialogTitle className={project.name ? "text-lg font-bold" : "sr-only"}>
            {project.name || "Construction work"}
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-600">
            {[...details, `${index + 1} of ${photos.length}`].join(" · ")}
          </DialogDescription>
          {project.description && (
            <p className="mt-2 whitespace-pre-line text-sm text-gray-700">{project.description}</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PhotoViewer;
