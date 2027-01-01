import { useState } from "react";
import { Play } from "lucide-react";
import { isVideo } from "@/lib/media";
import Media from "./Media";

// Holds a square space until the photo arrives, so lazy loading works and the
// page does not jump as much.
const MasonryPhoto = ({ path, alt }) => {
  const [loaded, setLoaded] = useState(false);
  const ready = () => setLoaded(true);
  return (
    <div
      onLoadCapture={ready}
      onErrorCapture={ready}
      onLoadedMetadataCapture={ready}
      className={`relative overflow-hidden rounded-2xl bg-gray-200 ${loaded ? "" : "aspect-square animate-pulse"}`}
    >
      <Media
        path={path}
        alt={alt}
        className="block h-auto w-full transition-transform duration-500 group-hover:scale-105"
      />
      {isVideo(path) && (
        <span className="absolute left-1/2 top-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white">
          <Play className="size-5 fill-current" />
        </span>
      )}
    </div>
  );
};

export default MasonryPhoto;
