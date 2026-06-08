"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/shared/api";
import { JobService } from "@/shared/services/job.service";

export default function ApplicationsPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [jobId, setJobId] = useState("");
  const [applications, setApplications] = useState<any[]>([]);

  useEffect(() => {
    JobService.getJobs({ page: 1, limit: 100 }).then((res) => setJobs(res.data || [])).catch(() => setJobs([]));
  }, []);

  useEffect(() => {
    if (!jobId) {
      setApplications([]);
      return;
    }
    api(`/base/applications/job/${jobId}`).then((res) => {
      setApplications(Array.isArray(res) ? res : res?.content || res?.data || []);
    }).catch(() => setApplications([]));
  }, [jobId]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black text-slate-950">Ho so ung vien</h1>
        <p className="mt-2 text-slate-600">Chon job de xem danh sach CV va danh gia vong.</p>
      </div>
      <select className="w-full max-w-xl rounded-lg border border-slate-300 bg-white px-4 py-3" value={jobId} onChange={(e) => setJobId(e.target.value)}>
        <option value="">Chon job</option>
        {jobs.map((job) => <option key={job.id} value={job.id}>{job.title}</option>)}
      </select>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {applications.map((app) => (
          <Link key={app.id} href={`/dashboard/applications/${app.id}`} className="block border-b border-slate-100 p-5 last:border-b-0 hover:bg-slate-50">
            <p className="font-black text-slate-900">{app.candidateName || app.fullName || app.email || app.id}</p>
            <p className="mt-1 text-sm text-slate-500">{app.status} | Round {app.currentRoundIndex ?? 0}</p>
          </Link>
        ))}
        {!applications.length ? <p className="p-5 text-sm text-slate-500">Chua co du lieu. Hay chon job co ung vien.</p> : null}
      </div>
    </div>
  );
}
