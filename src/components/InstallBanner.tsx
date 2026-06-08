"use client";

import { useState, useEffect } from "react";
import { usePWAInstall } from "@/hooks/usePWAInstall";
import { Download, X } from "lucide-react";

export default function InstallBanner() {
  const { isInstallable, handleInstallClick } = usePWAInstall();
  const [isDismissed, setIsDismissed] = useState(true);

  useEffect(() => {
    const dismissed = localStorage.getItem("pwa-install-dismissed") === "true";
    Promise.resolve().then(() => {
      setIsDismissed(dismissed);
    });
  }, []);

  const handleDismiss = () => {
    localStorage.setItem("pwa-install-dismissed", "true");
    setIsDismissed(true);
  };

  if (!isInstallable || isDismissed) return null;

  return (
    <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-2xl flex items-center justify-between gap-4 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="p-2.5 bg-blue-600 text-white rounded-xl">
          <Download className="w-5 h-5" />
        </div>
        <div className="text-left">
          <h4 className="text-sm font-bold text-slate-900">Cài đặt ứng dụng VTT Careers</h4>
          <p className="text-xs text-slate-500 font-medium">Trải nghiệm tuyển dụng nhanh hơn, mượt mà hơn và hỗ trợ truy cập offline.</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={handleInstallClick}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer border-none"
        >
          Cài đặt
        </button>
        <button
          onClick={handleDismiss}
          className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-all border-none cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
