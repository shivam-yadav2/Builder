import { useState } from "react";
import { ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Media from "./Media";

const ARROW_CLASS =
  "absolute top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-gray-900 shadow disabled:opacity-40";

// Photo viewer with details beside it. The dialog handles Escape, focus and
// screen readers. Render it with key={item._id} to start at the first photo.
const ShowcaseLightbox = ({ item, onClose, children }) => {
  const [index, setIndex] = useState(0);
  const media = item.images || [];
  const last = media.length - 1;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        data-lenis-prevent
        className="max-h-[92vh] max-w-5xl overflow-y-auto rounded-2xl bg-white text-gray-900 sm:max-w-5xl"
      >
        <DialogHeader className="text-left">
          <DialogTitle className="text-xl font-bold">{item.name}</DialogTitle>
          <DialogDescription className="flex items-center gap-1 text-gray-600">
            <MapPin className="size-3.5" /> {item.location}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="min-w-0">
            <div className="relative overflow-hidden rounded-2xl bg-gray-100">
              <Media
                key={media[index]}
                path={media[index]}
                alt={`${item.name}, photo ${index + 1}`}
                className="h-72 w-full object-cover sm:h-80"
                controls
                eager
              />
              {last > 0 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() => setIndex(index - 1)}
                    disabled={index === 0}
                    className={`${ARROW_CLASS} left-3`}
                  >
                    <ChevronLeft className="size-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() => setIndex(index + 1)}
                    disabled={index === last}
                    className={`${ARROW_CLASS} right-3`}
                  >
                    <ChevronRight className="size-5" />
                  </button>
                </>
              )}
            </div>
            {last > 0 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {media.map((path, i) => (
                  <button
                    key={path + i}
                    type="button"
                    aria-label={`Show photo ${i + 1}`}
                    aria-current={i === index}
                    onClick={() => setIndex(i)}
                    className={`h-16 w-20 shrink-0 overflow-hidden rounded-lg border-2 ${
                      i === index ? "border-emerald-700" : "border-transparent opacity-70"
                    }`}
                  >
                    <Media path={path} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-5">
            {children}
            {item.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ShowcaseLightbox;
