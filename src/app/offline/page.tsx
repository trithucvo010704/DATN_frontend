"use client";

import Link from "next/link";
import { WifiOff, RefreshCw } from "lucide-react";

export default function OfflinePage() {
  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 items-center justify-center p-6 text-center">
      <div className="bg-white rounded-3xl p-8 md:p-12 shadow-xl border border-slate-200/80 max-w-md w-full flex flex-col items-center gap-6">
        {/* Offline Icon */}
        <div className="w-20 h-20 rounded-full bg-red-50 text-red-500 flex items-center justify-center animate-pulse">
          <WifiOff className="w-10 h-10" />
        </div>

        {/* Messaging */}
        <div className="space-y-2">
          <h1 className="text-2xl font-extrabold text-slate-800 leading-snug">
            Mất kết nối Internet
          </h1>
          <p className="text-sm font-medium text-slate-500">
            Ứng dụng hiện đang chạy ở chế độ ngoại tuyến. Vui lòng kiểm tra lại kết nối mạng của bạn để truy cập trang này.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col w-full gap-3 mt-2">
          <button
            onClick={handleRetry}
            className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 border-none outline-none"
          >
            <RefreshCw className="w-4 h-4" />
            Thử tải lại
          </button>

          <Link
            href="/dashboard"
            className="w-full py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-all text-center no-underline"
          >
            Về bảng điều khiển (Đã lưu cache)
          </Link>
        </div>
      </div>
    </div>
  );
}
