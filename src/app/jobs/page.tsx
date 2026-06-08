"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import CandidateHeader from "@/components/CandidateHeader";
import CandidateFooter from "@/components/CandidateFooter";
import { JobService } from "@/shared/services/job.service";

export default function JobsPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(true);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await JobService.getPublicJobs({ keyword, page: 1, limit: 20 });
      setJobs(res.data || []);
    } catch {
      setJobs([]);
    } finally {
      setLoading(false);
    }
  }, [keyword]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <CandidateHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-10">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-black text-slate-950">Viec lam dang tuyen</h1>
            <p className="mt-2 text-slate-600">Loc va ung tuyen cac vi tri phu hop.</p>
          </div>
          <div className="flex gap-2">
            <input
              className="h-11 rounded-lg border border-slate-300 px-4 text-sm outline-none focus:border-blue-500"
              placeholder="Tu khoa..."
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
            />
            <button className="rounded-lg bg-blue-700 px-4 font-bold text-white" onClick={loadJobs}>Tim</button>
          </div>
        </div>

        {loading ? (
          <p className="text-slate-500">Dang tai...</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job) => (
              <Link key={job.id} href={`/jobs/${job.id}`} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:border-blue-300">
                <p className="text-lg font-black text-slate-900">{job.title}</p>
                <p className="mt-2 text-sm text-slate-500">{job.location || "Linh hoat"}</p>
                <p className="mt-4 line-clamp-2 text-sm text-slate-600">{job.summary || job.description || "Thong tin chi tiet trong mo ta cong viec."}</p>
              </Link>
            ))}
          </div>
        )}
      </main>
      <CandidateFooter />
    </div>
  );
}
