"use client";

import { useNetworkStatus } from "@/shared/hooks/useNetworkStatus";
import { AlertTriangle } from "lucide-react";

export default function NetworkBanner() {
  const isOnline = useNetworkStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[9999] transition-all duration-300">
      <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-2xl border border-slate-800 max-w-sm flex items-center gap-3.5">
        <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-500 flex items-center justify-center flex-shrink-0">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0 text-left">
          <p className="text-xs font-bold text-slate-200">Đang hoạt động ngoại tuyến</p>
          <p className="text-[10px] text-slate-400 font-medium leading-normal">
            Một số tính năng và dữ liệu có thể không cập nhật mới.
          </p>
        </div>
      </div>
    </div>
  );
}
