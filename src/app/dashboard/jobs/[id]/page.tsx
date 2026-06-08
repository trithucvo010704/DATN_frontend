"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/shared/api";
import { JobService } from "@/shared/services/job.service";
import { formatDate } from "@/shared/utils";

export default function DashboardJobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [job, setJob] = useState<any>(null);
  const [applications, setApplications] = useState<any[]>([]);

  useEffect(() => {
    if (!id) return;
    JobService.getJobById(id).then(setJob).catch(() => setJob(null));
    api(`/base/applications/job/${id}`).then((res) => {
      setApplications(Array.isArray(res) ? res : res?.content || res?.data || []);
    }).catch(() => setApplications([]));
  }, [id]);

  if (!job) return <p className="text-slate-500">Dang tai job...</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-bold text-blue-700">{job.status}</p>
          <h1 className="text-3xl font-black text-slate-950">{job.title}</h1>
          <p className="mt-2 text-slate-600">{job.location || "--"} | Deadline: {formatDate(job.deadline)}</p>
        </div>
        <Link href={`/dashboard/jobs/${id}/edit`} className="rounded-lg bg-blue-700 px-4 py-3 font-bold text-white">Sua job</Link>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-black text-slate-900">Mo ta</h2>
        <div className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-700">{job.description}</div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-black text-slate-900">Ung vien ({applications.length})</h2>
        <div className="mt-4 divide-y divide-slate-100">
          {applications.map((app) => (
            <Link key={app.id} href={`/dashboard/applications/${app.id}`} className="block py-3 hover:text-blue-700">
              <p className="font-bold">{app.candidateName || app.fullName || app.email || app.id}</p>
              <p className="text-sm text-slate-500">{app.status}</p>
            </Link>
          ))}
          {!applications.length ? <p className="text-sm text-slate-500">Chua co ho so.</p> : null}
        </div>
      </section>
    </div>
  );
}
