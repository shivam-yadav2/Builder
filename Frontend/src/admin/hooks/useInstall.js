import { useEffect, useState } from "react";

const MANIFEST = "/manifest.webmanifest";
let savedPrompt = null;

// Chrome offers the install only once and early, so it is caught on page load.
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    savedPrompt = event;
    window.dispatchEvent(new Event("install-ready"));
  });
}

// Makes only the admin pages installable. Without this, visitors of the public
// website would be offered the admin app.
export const useAdminManifest = () => {
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "manifest";
    link.href = MANIFEST;
    document.head.append(link);
    return () => link.remove();
  }, []);
};

const isInstalled = () =>
  window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

const isIos = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

export const useInstall = () => {
  const [ready, setReady] = useState(Boolean(savedPrompt));
  const [installed, setInstalled] = useState(isInstalled);

  useEffect(() => {
    const onReady = () => setReady(true);
    const onInstalled = () => setInstalled(true);
    window.addEventListener("install-ready", onReady);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("install-ready", onReady);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = async () => {
    await savedPrompt?.prompt();
    savedPrompt = null;
    setReady(false);
  };

  return { canInstall: ready && !installed, showIosHelp: isIos() && !installed, install };
};
