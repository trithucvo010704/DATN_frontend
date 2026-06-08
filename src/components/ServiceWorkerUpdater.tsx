"use client";

import { useEffect, useState } from "react";

export default function ServiceWorkerUpdater() {
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    navigator.serviceWorker.getRegistration().then((registration) => {
      if (!registration) return;
      if (registration.waiting) setWaitingWorker(registration.waiting);

      registration.addEventListener("updatefound", () => {
        const installingWorker = registration.installing;
        installingWorker?.addEventListener("statechange", () => {
          if (installingWorker.state === "installed" && navigator.serviceWorker.controller) {
            setWaitingWorker(installingWorker);
          }
        });
      });
    });

    const onControllerChange = () => window.location.reload();
    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);
    return () => {
      navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
    };
  }, []);

  if (!waitingWorker) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 rounded-lg border border-blue-200 bg-white p-4 shadow-xl">
      <p className="mb-3 text-sm font-semibold text-slate-800">Co ban cap nhat moi.</p>
      <button
        className="rounded-md bg-blue-700 px-4 py-2 text-sm font-bold text-white"
        onClick={() => waitingWorker.postMessage({ type: "SKIP_WAITING" })}
      >
        Tai lai
      </button>
    </div>
  );
}
