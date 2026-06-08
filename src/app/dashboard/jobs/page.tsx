"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AgentService } from "@/shared/services/agent.service";
import { JobService } from "@/shared/services/job.service";
import { useToast } from "@/shared/toast";

export default function DashboardJobsPage() {
  const { toast } = useToast();
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [postingId, setPostingId] = useState<string | null>(null);

  const loadJobs = async () => {
    setLoading(true);
    try {
      const res = await JobService.getJobs({ page: 1, limit: 100 });
      setJobs(res.data || []);
    } catch {
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const publishJob = async (id: string) => {
    await JobService.publishJob(id);
    toast("success", "Da publish job");
    loadJobs();
  };

  const previewSocial = async (job: any) => {
    setPostingId(job.id);
    try {
      const res = await AgentService.previewSocialPost({
        jobId: job.id,
        jdTitle: job.title,
        jdContent: job.description,
        targetUrls: ["https://www.facebook.com/me"],
        draftOnly: true,
      } as any);
      toast("info", res?.generatedContent?.slice(0, 120) || "Da tao preview social");
    } catch (error: any) {
      toast("error", error.message);
    } finally {
      setPostingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-950">Quan ly viec lam</h1>
          <p className="mt-2 text-slate-600">Tao JD, publish va chuan bi noi dung social.</p>
        </div>
        <Link href="/dashboard/jobs/new" className="rounded-lg bg-blue-700 px-4 py-3 font-bold text-white">Tao job</Link>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {loading ? <p className="p-5 text-slate-500">Dang tai...</p> : jobs.map((job) => (
          <div key={job.id} className="grid gap-4 border-b border-slate-100 p-5 last:border-b-0 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <Link href={`/dashboard/jobs/${job.id}`} className="text-lg font-black text-slate-900 hover:text-blue-700">{job.title}</Link>
              <p className="mt-1 text-sm text-slate-500">{job.location || "--"} | {job.status}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href={`/dashboard/jobs/${job.id}/edit`} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold">Sua</Link>
              <button className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold" onClick={() => publishJob(job.id)}>Publish</button>
              <button disabled={postingId === job.id} className="rounded-lg bg-blue-700 px-3 py-2 text-sm font-bold text-white disabled:opacity-60" onClick={() => previewSocial(job)}>
                Social preview
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
