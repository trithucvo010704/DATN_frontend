"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import CandidateHeader from "@/components/CandidateHeader";
import CandidateFooter from "@/components/CandidateFooter";
import { api } from "@/shared/api";
import { useToast } from "@/shared/toast";

export default function CandidateJobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const [job, setJob] = useState<any>(null);
  const [form, setForm] = useState({ fullName: "", email: "", phone: "" });
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    api(`/base/jobs/public/id/${id}`, { auth: false })
      .then(setJob)
      .catch(() => setJob(null));
  }, [id]);

  const submitApplication = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!cvFile) {
      toast("warning", "Vui long chon file CV");
      return;
    }
    const body = new FormData();
    body.set("fullName", form.fullName);
    body.set("email", form.email);
    body.set("phone", form.phone);
    body.set("cvFile", cvFile);
    setSubmitting(true);
    try {
      await api(`/base/applications/apply/${id}`, { method: "POST", body, auth: false });
      toast("success", "Nop ho so thanh cong");
      setForm({ fullName: "", email: "", phone: "" });
      setCvFile(null);
    } catch (error: any) {
      toast("error", error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <CandidateHeader />
      <main className="mx-auto grid w-full max-w-7xl flex-1 gap-8 px-6 py-10 lg:grid-cols-[1fr_380px]">
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          {job ? (
            <>
              <p className="text-sm font-bold text-blue-700">{job.location || "Linh hoat"}</p>
              <h1 className="mt-2 text-3xl font-black text-slate-950">{job.title}</h1>
              <div className="prose prose-slate mt-6 max-w-none whitespace-pre-wrap text-sm leading-7 text-slate-700">
                {job.description || "Chua co mo ta chi tiet."}
              </div>
            </>
          ) : <p className="text-slate-500">Khong tim thay viec lam.</p>}
        </section>

        <form onSubmit={submitApplication} className="h-fit rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-black text-slate-900">Ung tuyen</h2>
          <div className="mt-5 space-y-4">
            <input required className="w-full rounded-lg border border-slate-300 px-4 py-3" placeholder="Ho ten" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            <input required type="email" className="w-full rounded-lg border border-slate-300 px-4 py-3" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <input className="w-full rounded-lg border border-slate-300 px-4 py-3" placeholder="So dien thoai" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <input required type="file" accept=".pdf,.doc,.docx" className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm" onChange={(e) => setCvFile(e.target.files?.[0] || null)} />
            <button disabled={submitting} className="w-full rounded-lg bg-blue-700 px-4 py-3 font-bold text-white disabled:opacity-60">
              {submitting ? "Dang nop..." : "Nop ho so"}
            </button>
          </div>
        </form>
      </main>
      <CandidateFooter />
    </div>
  );
}
