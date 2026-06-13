"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Bell, Bot, Briefcase, FileText, FolderTree, Share2, ShieldAlert, User, Users } from "lucide-react";
import { useNotifications } from "@/shared/notification";
import { cn } from "@/shared/utils";

const items = [
  { key: "dashboard", label: "Tong quan", href: "/dashboard", icon: BarChart3 },
  { key: "jobs", label: "Viec lam", href: "/dashboard/jobs", icon: Briefcase },
  { key: "applications", label: "Ung vien", href: "/dashboard/applications", icon: Users },
  { key: "categories", label: "Danh muc", href: "/dashboard/categories", icon: FolderTree },
  { key: "forms", label: "Mau email", href: "/dashboard/forms", icon: FileText },
  { key: "assistant", label: "AI Assistant", href: "/dashboard/assistant", icon: Bot },
  { key: "social", label: "AI Social", href: "/dashboard/social", icon: Share2 },
  { key: "notifications", label: "Thong bao", href: "/dashboard/notifications", icon: Bell },
  { key: "profile", label: "Ho so DN", href: "/dashboard/profile", icon: User },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { hasUnread } = useNotifications();

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-slate-200 bg-white px-4 py-5 md:block">
      <Link href="/dashboard" className="mb-8 flex items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-700 text-white">
          <ShieldAlert className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-slate-900">VTT Careers</p>
          <p className="text-xs font-medium text-slate-500">HR Workspace</p>
        </div>
      </Link>

      <nav className="space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.key}
              href={item.href}
              className={cn(
                "flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold transition",
                active ? "bg-blue-50 text-blue-800" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
              )}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4" />
                {item.label}
              </span>
              {item.key === "notifications" && hasUnread ? (
                <span className="h-2 w-2 rounded-full bg-blue-600" />
              ) : null}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
