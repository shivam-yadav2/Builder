import { isVideo, mediaUrl, PLACEHOLDER_IMAGE } from "@/lib/media";

const showPlaceholder = (event) => {
  if (!event.currentTarget.src.endsWith(PLACEHOLDER_IMAGE)) {
    event.currentTarget.src = PLACEHOLDER_IMAGE;
  }
};

// Shows an uploaded photo or video. Videos never start by themselves, and only
// their first frame is downloaded until someone presses play.
const Media = ({ path, alt, className, controls = false, eager = false }) =>
  isVideo(path) ? (
    <video
      src={`${mediaUrl(path)}#t=0.1`}
      className={className}
      aria-label={alt}
      preload="metadata"
      controls={controls}
      muted={!controls}
      playsInline
    />
  ) : (
    <img
      src={mediaUrl(path)}
      alt={alt}
      className={className}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={showPlaceholder}
    />
  );

export default Media;
