"use client";

import { useEffect, useState } from "react";
import { api } from "@/shared/api";
import { useNotifications } from "@/shared/notification";
import { useToast } from "@/shared/toast";
import { formatDate } from "@/shared/utils";

export default function NotificationsPage() {
  const { toast } = useToast();
  const { markAllAsRead, refreshNotifications } = useNotifications();
  const [items, setItems] = useState<any[]>([]);

  const load = () => api("/base/notifications?page=1&limit=100").then((res) => {
    setItems(Array.isArray(res) ? res : res?.content || res?.data || []);
  }).catch(() => setItems([]));

  useEffect(() => {
    load();
  }, []);

  const readAll = async () => {
    try {
      await markAllAsRead();
      await refreshNotifications();
      load();
      toast("success", "Da danh dau doc tat ca");
    } catch (error: any) {
      toast("error", error.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-950">Thong bao</h1>
          <p className="mt-2 text-slate-600">Polling moi 60 giay, khong giu ket noi SSE dai han.</p>
        </div>
        <button onClick={readAll} className="rounded-lg bg-blue-700 px-4 py-2 font-bold text-white">Doc tat ca</button>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white">
        {items.map((item) => (
          <div key={item.id} className="border-b border-slate-100 p-5 last:border-b-0">
            <p className="font-black text-slate-900">{item.title}</p>
            <p className="mt-1 text-sm text-slate-600">{item.message}</p>
            <p className="mt-2 text-xs text-slate-400">{formatDate(item.createdAt)}</p>
          </div>
        ))}
        {!items.length ? <p className="p-5 text-sm text-slate-500">Chua co thong bao.</p> : null}
      </div>
    </div>
  );
}
