"use client";

import { useEffect, useState } from "react";

export function usePWAInstall() {
  const [promptEvent, setPromptEvent] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);

  useEffect(() => {
    const onBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event);
      setIsInstallable(true);
    };

    const onInstalled = () => {
      setPromptEvent(null);
      setIsInstallable(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!promptEvent) return;
    promptEvent.prompt();
    await promptEvent.userChoice;
    setPromptEvent(null);
    setIsInstallable(false);
  };

  return { isInstallable, handleInstallClick };
}
