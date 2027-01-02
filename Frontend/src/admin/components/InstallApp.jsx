import { Share, Smartphone } from "lucide-react";
import { useInstall } from "@admin/hooks/useInstall";
import { Button } from "@/components/ui/button";

// Appears only when the app is not installed yet.
const InstallApp = () => {
  const { canInstall, showIosHelp, install } = useInstall();
  if (!canInstall && !showIosHelp) return null;
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border bg-white p-4">
      <Smartphone className="size-6 text-emerald-800" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-gray-900">Put this app on your phone</p>
        {showIosHelp && !canInstall ? (
          <p className="text-sm text-gray-700">
            In Safari tap <Share className="inline size-4" aria-label="Share" />, then Add to Home
            Screen.
          </p>
        ) : (
          <p className="text-sm text-gray-700">Open it with one tap, like any other app.</p>
        )}
      </div>
      {canInstall && (
        <Button onClick={install} className="min-h-11 bg-emerald-800 hover:bg-emerald-900">
          Install
        </Button>
      )}
    </div>
  );
};

export default InstallApp;
