"use client";

import Link from "next/link";
import { Bell, LogOut, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/shared/auth";
import { useNotifications } from "@/shared/notification";

export default function DashboardHeader() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { hasUnread } = useNotifications();

  const handleLogout = async () => {
    await logout();
    router.push("/dashboard/login");
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
      <div className="flex items-center gap-4">
        <div className="relative hidden sm:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            className="h-10 w-72 rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:bg-white"
            placeholder="Tim job, ung vien..."
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Link href="/dashboard/notifications" className="relative rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50">
          <Bell className="h-5 w-5" />
          {hasUnread ? <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-blue-600" /> : null}
        </Link>
        <Link href="/dashboard/profile" className="hidden text-right sm:block">
          <p className="text-sm font-bold text-slate-900">{user?.companyName || user?.email || "Doanh nghiep"}</p>
          <p className="text-xs text-slate-500">HR Manager</p>
        </Link>
        <button
          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
          onClick={handleLogout}
          title="Dang xuat"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
}
