"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import CandidateHeader from "@/components/CandidateHeader";
import CandidateFooter from "@/components/CandidateFooter";
import { api } from "@/shared/api";

export default function HomePage() {
  const [jobs, setJobs] = useState<any[]>([]);

  useEffect(() => {
    api("/base/jobs/public?page=1&limit=6", { auth: false })
      .then((res) => setJobs(Array.isArray(res) ? res : res?.content || res?.data || []))
      .catch(() => setJobs([]));
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <CandidateHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-12">
        <section className="grid gap-10 py-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="mb-3 text-sm font-bold uppercase tracking-wide text-blue-700">AI Recruitment Portal</p>
            <h1 className="max-w-3xl text-4xl font-black leading-tight text-slate-950 md:text-6xl">
              Tim viec nhanh hon voi VTT Careers
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
              Kham pha viec lam dang tuyen, nop CV truc tuyen va nhan phan hoi tu nha tuyen dung trong mot cong thong tin gon gang.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link className="rounded-lg bg-blue-700 px-5 py-3 font-bold text-white" href="/jobs">
                Xem viec lam
              </Link>
              <Link className="rounded-lg border border-slate-300 bg-white px-5 py-3 font-bold text-slate-800" href="/dashboard/login">
                Nha tuyen dung
              </Link>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="mb-4 text-sm font-bold text-slate-500">Viec lam moi</p>
            <div className="space-y-3">
              {jobs.length ? jobs.map((job) => (
                <Link key={job.id} href={`/jobs/${job.id}`} className="block rounded-lg border border-slate-200 p-4 hover:border-blue-300 hover:bg-blue-50">
                  <p className="font-bold text-slate-900">{job.title}</p>
                  <p className="mt-1 text-sm text-slate-500">{job.location || "Linh hoat"}</p>
                </Link>
              )) : <p className="text-sm text-slate-500">Dang tai du lieu viec lam...</p>}
            </div>
          </div>
        </section>
      </main>
      <CandidateFooter />
    </div>
  );
}
