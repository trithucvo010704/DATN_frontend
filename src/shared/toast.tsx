"use client";

import React, { createContext, useContext, useMemo, useState } from "react";

type ToastKind = "success" | "error" | "info" | "warning";

interface ToastItem {
  id: number;
  kind: ToastKind;
  message: string;
}

interface ToastContextValue {
  toast: (kind: ToastKind, message: string) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);
let externalToast: ((kind: ToastKind, message: string) => void) | null = null;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const toast = (kind: ToastKind, message: string) => {
    const id = Date.now() + Math.random();
    setItems((prev) => [{ id, kind, message }, ...prev].slice(0, 4));
    window.setTimeout(() => {
      setItems((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  };

  externalToast = toast;

  const value = useMemo(() => ({ toast }), []);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed right-4 top-4 z-[100] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-3">
        {items.map((item) => (
          <div
            key={item.id}
            className={[
              "rounded-lg border px-4 py-3 text-sm font-medium shadow-lg",
              item.kind === "success" && "border-emerald-200 bg-emerald-50 text-emerald-800",
              item.kind === "error" && "border-rose-200 bg-rose-50 text-rose-800",
              item.kind === "warning" && "border-amber-200 bg-amber-50 text-amber-800",
              item.kind === "info" && "border-blue-200 bg-blue-50 text-blue-800",
            ].filter(Boolean).join(" ")}
          >
            {item.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within ToastProvider");
  return context;
}

export function triggerGlobalToast(kind: ToastKind, message: string) {
  externalToast?.(kind, message);
}
