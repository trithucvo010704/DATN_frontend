"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/shared/api";
import { useToast } from "@/shared/toast";
import { formatDate } from "@/shared/utils";

export default function ApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const [application, setApplication] = useState<any>(null);
  const [note, setNote] = useState("");
  const [loadingAction, setLoadingAction] = useState(false);

  const loadDetail = () => {
    if (!id) return;
    api(`/base/applications/${id}`).then(setApplication).catch(() => setApplication(null));
  };

  useEffect(loadDetail, [id]);

  const evaluate = async (result: "PASS" | "FAIL") => {
    setLoadingAction(true);
    try {
      await api(`/base/applications/${id}/evaluate`, {
        method: "POST",
        body: { result, note },
      });
      toast("success", `Da danh gia ${result}`);
      loadDetail();
    } catch (error: any) {
      toast("error", error.message);
    } finally {
      setLoadingAction(false);
    }
  };

  const scheduleInterview = async () => {
    setLoadingAction(true);
    try {
      await api("/api/agent/interview/schedule", {
        method: "POST",
        body: {
          applicationId: id,
          proposedDate: new Date().toISOString().slice(0, 10),
          proposedTime: "10:00",
          durationMinutes: 30,
          interviewType: "online",
          notes: note || "HR hen lich phong van",
        },
      });
      toast("success", "Da gui yeu cau xep lich phong van");
    } catch (error: any) {
      toast("error", error.message);
    } finally {
      setLoadingAction(false);
    }
  };

  if (!application) return <p className="text-slate-500">Dang tai ho so...</p>;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-bold text-blue-700">{application.status}</p>
        <h1 className="text-3xl font-black text-slate-950">{application.candidate?.fullName || application.candidateName || application.email || "Ung vien"}</h1>
        <p className="mt-2 text-slate-600">Nop luc: {formatDate(application.submittedAt)}</p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-black text-slate-900">Thong tin</h2>
        <div className="mt-4 grid gap-3 text-sm text-slate-700 md:grid-cols-2">
          <p>Email: {application.candidate?.email || application.email || "--"}</p>
          <p>Phone: {application.candidate?.phone || application.phone || "--"}</p>
          <p>Job: {application.job?.title || application.jobTitle || "--"}</p>
          <p>Round: {application.currentRoundIndex ?? 0}</p>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-black text-slate-900">Danh gia</h2>
        <textarea className="mt-4 w-full rounded-lg border border-slate-300 px-4 py-3" rows={4} placeholder="Ghi chu danh gia..." value={note} onChange={(e) => setNote(e.target.value)} />
        <div className="mt-4 flex flex-wrap gap-2">
          <button disabled={loadingAction} className="rounded-lg bg-emerald-700 px-4 py-2 font-bold text-white disabled:opacity-60" onClick={() => evaluate("PASS")}>PASS</button>
          <button disabled={loadingAction} className="rounded-lg bg-rose-700 px-4 py-2 font-bold text-white disabled:opacity-60" onClick={() => evaluate("FAIL")}>FAIL</button>
          <button disabled={loadingAction} className="rounded-lg border border-slate-300 px-4 py-2 font-bold disabled:opacity-60" onClick={scheduleInterview}>AI xep lich</button>
        </div>
      </section>
    </div>
  );
}
