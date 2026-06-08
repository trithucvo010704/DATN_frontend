"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/shared/api";

export default function DashboardPage() {
  const [stats, setStats] = useState<any>({});

  useEffect(() => {
    api("/base/dashboard/stats").then(setStats).catch(() => setStats({}));
  }, []);

  const cards = [
    { label: "Tin tuyen dung", value: stats.totalJobs ?? stats.jobs ?? 0, href: "/dashboard/jobs" },
    { label: "Ho so ung vien", value: stats.totalApplications ?? stats.applications ?? 0, href: "/dashboard/applications" },
    { label: "Dang xu ly", value: stats.inProcessApplications ?? 0, href: "/dashboard/applications" },
    { label: "Thong bao", value: stats.unreadNotifications ?? 0, href: "/dashboard/notifications" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black text-slate-950">Tong quan</h1>
        <p className="mt-2 text-slate-600">Theo doi phieu tuyen dung va cac tac vu AI.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Link key={card.label} href={card.href} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:border-blue-300">
            <p className="text-sm font-semibold text-slate-500">{card.label}</p>
            <p className="mt-3 text-3xl font-black text-slate-950">{card.value}</p>
          </Link>
        ))}
      </div>
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-black text-slate-900">Luồng MVP</h2>
        <p className="mt-2 text-sm leading-7 text-slate-600">
          Tao job, dung AI sinh JD, publish, nhan CV, danh gia vong va gui email thong bao. Social/RPA van giu o module rieng de demo khi can.
        </p>
      </section>
    </div>
  );
}
