import { useEffect, useMemo } from "react";
import { Star, X } from "lucide-react";
import { toast } from "sonner";
import Media from "@/components/common/Media";

export const MAX_PHOTOS = 15;

// photos: saved paths (text) and new files, in the order they will be shown.
const PhotoPicker = ({ photos, onChange, error }) => {
  const previews = useMemo(
    () => new Map(photos.filter((p) => p instanceof File).map((f) => [f, URL.createObjectURL(f)])),
    [photos]
  );
  useEffect(() => () => previews.forEach((url) => URL.revokeObjectURL(url)), [previews]);

  const add = (event) => {
    const files = Array.from(event.target.files);
    event.target.value = ""; // allows choosing the same photo again
    const room = MAX_PHOTOS - photos.length;
    if (files.length > room)
      toast.error(`Only ${MAX_PHOTOS} files fit here. Extra ones were skipped.`);
    onChange([...photos, ...files.slice(0, Math.max(0, room))]);
  };
  const remove = (photo) => onChange(photos.filter((item) => item !== photo));
  const makeCover = (photo) => onChange([photo, ...photos.filter((item) => item !== photo)]);

  const preview = (photo, index) => {
    const className = "aspect-square w-full rounded-xl bg-gray-100 object-cover";
    const alt = `Photo ${index + 1}`;
    if (!(photo instanceof File)) return <Media path={photo} alt={alt} className={className} />;
    return photo.type.startsWith("video/") ? (
      <video src={previews.get(photo)} className={className} muted aria-label={alt} />
    ) : (
      <img src={previews.get(photo)} alt={alt} className={className} />
    );
  };

  return (
    <div>
      {/* A plain file input: wrappers and accept filters stopped selection on
          some phones. */}
      <input
        type="file"
        multiple
        aria-label="Add photos"
        onChange={add}
        className={`block w-full cursor-pointer rounded-xl border-2 border-dashed bg-emerald-50 p-3 text-sm text-gray-700 file:mr-3 file:min-h-11 file:rounded-lg file:border-0 file:bg-emerald-700 file:px-5 file:font-semibold file:text-white ${
          error ? "border-red-500" : "border-emerald-400"
        }`}
      />
      {error && <p className="mt-1 text-sm text-red-700">{error}</p>}
      {photos.length > 0 && (
        <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
          {photos.map((photo, index) => (
            <li
              key={photo instanceof File ? `${photo.name}-${photo.lastModified}-${index}` : photo}
              className="relative"
            >
              {preview(photo, index)}
              <button
                type="button"
                onClick={() => remove(photo)}
                aria-label={`Remove photo ${index + 1}`}
                className="absolute right-1 top-1 flex size-9 items-center justify-center rounded-full bg-black/70 text-white"
              >
                <X className="size-4" />
              </button>
              {index === 0 ? (
                <span className="absolute bottom-1 left-1 rounded-full bg-emerald-800 px-2 py-0.5 text-xs font-semibold text-white">
                  Cover
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => makeCover(photo)}
                  aria-label={`Make photo ${index + 1} the cover`}
                  className="absolute bottom-1 left-1 flex size-9 items-center justify-center rounded-full bg-white/90 text-gray-800"
                >
                  <Star className="size-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default PhotoPicker;
