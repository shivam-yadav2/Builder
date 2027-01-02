import { useEffect, useRef, useState } from "react";
import { CheckCircle2, ImagePlus, Loader2 } from "lucide-react";
import adminApi, { errorMessage } from "@admin/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { shrinkImage } from "@/lib/image";

const AT_ONCE = 2;
const EMPTY = { total: 0, done: 0, failed: [] };

// Uploads construction photos as soon as they are chosen, with nothing to fill
// in. More photos can be added while earlier ones are still uploading.
const QuickPhotoUpload = ({ onUploaded }) => {
  const [progress, setProgress] = useState(EMPTY);
  const [dragging, setDragging] = useState(false);
  const queue = useRef([]);
  const running = useRef(0);

  const { total, done, failed } = progress;
  const busy = total > done + failed.length;

  // Warn before the page is closed while photos are still uploading.
  useEffect(() => {
    if (!busy) return undefined;
    const warn = (event) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [busy]);

  const uploadOne = async (file) => {
    try {
      const form = new FormData();
      form.append("category", "construction");
      form.append("images", await shrinkImage(file));
      const res = await adminApi.post("/gallery/add", form);
      onUploaded(res.data.data);
      setProgress((now) => ({ ...now, done: now.done + 1 }));
    } catch (error) {
      const message = errorMessage(error, "Upload failed");
      setProgress((now) => ({ ...now, failed: [...now.failed, { file, message }] }));
    }
  };

  const work = async () => {
    running.current += 1;
    while (queue.current.length) await uploadOne(queue.current.shift());
    running.current -= 1;
  };

  const startWorkers = () => {
    const wanted = Math.min(AT_ONCE - running.current, queue.current.length);
    for (let i = 0; i < wanted; i += 1) work();
  };

  const addFiles = (files) => {
    const added = Array.from(files);
    if (!added.length) return;
    queue.current.push(...added);
    // A finished batch is cleared, and a running one grows.
    setProgress((now) =>
      busy ? { ...now, total: now.total + added.length } : { ...EMPTY, total: added.length }
    );
    startWorkers();
  };

  const retry = () => {
    queue.current.push(...failed.map(({ file }) => file));
    setProgress((now) => ({ ...now, failed: [] }));
    startWorkers();
  };

  return (
    <Card
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        addFiles(event.dataTransfer.files);
      }}
      className={`border-2 border-dashed ${dragging ? "border-emerald-700 bg-emerald-50" : "border-emerald-300"}`}
    >
      <CardContent className="space-y-4">
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
            <ImagePlus className="size-5" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Upload construction photos</h2>
            <p className="text-sm text-gray-600">
              Just choose photos or videos. They upload and go live by themselves, with nothing to
              fill in.
            </p>
          </div>
        </div>

        {/* A plain file input with no accept filter: a filter or wrapper stopped
            photo selection on some phones. */}
        <input
          type="file"
          multiple
          aria-label="Choose construction photos or videos"
          onChange={(event) => {
            addFiles(event.target.files);
            event.target.value = ""; // allows choosing the same photo again
          }}
          className="block w-full cursor-pointer rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-700 file:mr-3 file:rounded-md file:border-0 file:bg-emerald-700 file:px-4 file:py-2 file:font-medium file:text-white"
        />

        {total > 0 && (
          <div className="space-y-2">
            <div
              role="progressbar"
              aria-label="Photo upload"
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={done}
              className="h-2 overflow-hidden rounded-full bg-gray-200"
            >
              <div
                className="h-full bg-emerald-700 transition-all"
                style={{ width: `${(done / total) * 100}%` }}
              />
            </div>
            <p role="status" className="flex items-center gap-2 text-sm text-gray-700">
              {busy ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <CheckCircle2 className="size-4 text-emerald-700" />
              )}
              {done} of {total} uploaded
            </p>
          </div>
        )}

        {failed.length > 0 && (
          <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
            <p className="font-medium">{failed.length} not uploaded</p>
            <ul className="my-2 list-inside list-disc">
              {failed.slice(0, 5).map(({ file, message }, index) => (
                <li key={index}>
                  {file.name}: {message}
                </li>
              ))}
            </ul>
            {!busy && (
              <Button size="sm" variant="outline" onClick={retry}>
                Try these again
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default QuickPhotoUpload;
