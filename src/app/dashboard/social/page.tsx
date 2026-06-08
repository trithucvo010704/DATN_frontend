"use client";

import { useEffect, useState } from "react";
import { api } from "@/shared/api";
import { AgentService } from "@/shared/services/agent.service";
import { JobService } from "@/shared/services/job.service";
import { useToast } from "@/shared/toast";

export default function DashboardSocialPage() {
  const { toast } = useToast();
  const [jobs, setJobs] = useState<any[]>([]);
  const [interactions, setInteractions] = useState<any[]>([]);
  const [selectedJobId, setSelectedJobId] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    JobService.getJobs({ page: 1, limit: 100 }).then((res) => setJobs(res.data || [])).catch(() => setJobs([]));
    api("/api/agent/social/interactions").then((res) => setInteractions(Array.isArray(res) ? res : res?.content || res?.data || [])).catch(() => setInteractions([]));
  }, []);

  const preview = async () => {
    const job = jobs.find((item) => item.id === selectedJobId);
    if (!job) {
      toast("warning", "Chon job truoc");
      return;
    }
    setLoading(true);
    try {
      const res = await AgentService.previewSocialPost({
        jobId: job.id,
        jdTitle: job.title,
        jdContent: job.description,
        targetUrls: ["https://www.facebook.com/me"],
        draftOnly: true,
      } as any);
      setContent(res?.generatedContent || "");
      toast("success", "Da tao ban social preview");
    } catch (error: any) {
      toast("error", error.message);
    } finally {
      setLoading(false);
    }
  };

  const post = async () => {
    const job = jobs.find((item) => item.id === selectedJobId);
    if (!job) return;
    setLoading(true);
    try {
      await AgentService.postSocial({
        jobId: job.id,
        jdTitle: job.title,
        jdContent: content || job.description,
        targetUrls: ["https://www.facebook.com/me"],
        draftOnly: false,
      } as any);
      toast("success", "Da gui len Social Poster");
    } catch (error: any) {
      toast("error", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
      <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
        <div>
          <h1 className="text-3xl font-black text-slate-950">AI Social</h1>
          <p className="mt-2 text-slate-600">Preview noi dung social. Worker/RPA de rieng khi demo.</p>
        </div>
        <select className="w-full rounded-lg border border-slate-300 px-4 py-3" value={selectedJobId} onChange={(e) => setSelectedJobId(e.target.value)}>
          <option value="">Chon job</option>
          {jobs.map((job) => <option key={job.id} value={job.id}>{job.title}</option>)}
        </select>
        <textarea rows={12} className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm" value={content} onChange={(e) => setContent(e.target.value)} placeholder="Noi dung bai dang..." />
        <div className="flex gap-2">
          <button disabled={loading} onClick={preview} className="rounded-lg border border-slate-300 px-4 py-2 font-bold disabled:opacity-60">Preview</button>
          <button disabled={loading || !content} onClick={post} className="rounded-lg bg-blue-700 px-4 py-2 font-bold text-white disabled:opacity-60">Gui post</button>
        </div>
      </section>
      <aside className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-black text-slate-900">Tuong tac gan day</h2>
        <div className="mt-4 space-y-3">
          {interactions.slice(0, 8).map((item) => (
            <div key={item.id || item.sourceId} className="rounded-lg border border-slate-100 p-3">
              <p className="text-sm font-bold text-slate-900">{item.userName || item.source}</p>
              <p className="mt-1 text-sm text-slate-600">{item.content}</p>
            </div>
          ))}
          {!interactions.length ? <p className="text-sm text-slate-500">Chua co tuong tac.</p> : null}
        </div>
      </aside>
    </div>
  );
}
