"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { AgentService } from "@/shared/services/agent.service";
import { CategoryService } from "@/shared/services/category.service";
import { JobService } from "@/shared/services/job.service";
import { useToast } from "@/shared/toast";

interface JobFormProps {
  jobId?: string;
  isEdit?: boolean;
}

const emptyForm = {
  title: "",
  location: "",
  workTime: "Toan thoi gian",
  salaryFrom: "",
  salaryTo: "",
  unit: "VND",
  yoe: "",
  description: "",
  status: "INACTIVE",
  deadline: "",
  categoryId: "",
};

export default function JobForm({ jobId, isEdit = false }: JobFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState<any>(emptyForm);
  const [categories, setCategories] = useState<any[]>([]);
  const [rounds, setRounds] = useState([{ roundIndex: 0, roundName: "Sang loc CV" }]);
  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    CategoryService.getCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    if (!isEdit || !jobId) return;
    JobService.getJobById(jobId).then((job: any) => {
      setForm({
        title: job.title || "",
        location: job.location || "",
        workTime: job.workTime || "Toan thoi gian",
        salaryFrom: job.salaryFrom ?? "",
        salaryTo: job.salaryTo ?? "",
        unit: job.unit || "VND",
        yoe: job.yoe ?? "",
        description: job.description || "",
        status: job.status || "INACTIVE",
        deadline: job.deadline ? String(job.deadline).slice(0, 16) : "",
        categoryId: job.categoryId || "",
      });
      if (Array.isArray(job.rounds) && job.rounds.length) {
        setRounds(job.rounds.map((round: any, index: number) => ({
          roundIndex: round.roundIndex ?? index,
          roundName: round.roundName || `Vong ${index + 1}`,
        })));
      }
    }).catch((error) => toast("error", error.message));
  }, [isEdit, jobId, toast]);

  const updateForm = (key: string, value: any) => setForm((prev: any) => ({ ...prev, [key]: value }));

  const generateJd = async () => {
    if (!form.title.trim()) {
      toast("warning", "Nhap chuc danh truoc khi goi AI");
      return;
    }
    setAiLoading(true);
    try {
      const data = await AgentService.generateJd({
        keyword: form.title,
        level: form.yoe && Number(form.yoe) > 3 ? "Senior" : "Mid-level",
        jobType: form.workTime,
        industry: categories.find((item) => item.id === form.categoryId)?.name || "Cong nghe thong tin",
        salaryRange: form.salaryFrom || form.salaryTo ? `${form.salaryFrom || ""} - ${form.salaryTo || ""} ${form.unit}` : "Thoa thuan",
        location: form.location || "Chua xac dinh",
        language: "vi",
      } as any);

      const lines = [
        `## ${data.title || form.title}`,
        data.summary || "",
        Array.isArray(data.responsibilities) ? `\n### Trach nhiem\n${data.responsibilities.map((item: string) => `- ${item}`).join("\n")}` : "",
        Array.isArray(data.requirements) ? `\n### Yeu cau\n${data.requirements.map((item: string) => `- ${item}`).join("\n")}` : "",
        Array.isArray(data.benefits) ? `\n### Quyen loi\n${data.benefits.map((item: string) => `- ${item}`).join("\n")}` : "",
      ].filter(Boolean);
      updateForm("description", lines.join("\n\n"));
      if (Array.isArray(data.suggestedRounds) && data.suggestedRounds.length) {
        setRounds(data.suggestedRounds.slice(0, 3).map((round: any, index: number) => ({
          roundIndex: round.roundIndex ?? index,
          roundName: round.roundName || `Vong ${index + 1}`,
        })));
      }
      toast("success", "Da sinh JD bang AI");
    } catch (error: any) {
      toast("error", error.message);
    } finally {
      setAiLoading(false);
    }
  };

  const saveJob = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      salaryFrom: form.salaryFrom === "" ? null : Number(form.salaryFrom),
      salaryTo: form.salaryTo === "" ? null : Number(form.salaryTo),
      yoe: form.yoe === "" ? null : Number(form.yoe),
      deadline: form.deadline ? new Date(form.deadline).toISOString() : null,
      categoryId: form.categoryId || null,
      roundCount: rounds.length,
      rounds: rounds.map((round, index) => ({ ...round, roundIndex: index })),
    };

    try {
      if (isEdit && jobId) {
        await JobService.updateJob(jobId, payload);
        toast("success", "Da cap nhat job");
      } else {
        await JobService.createJob(payload);
        toast("success", "Da tao job");
      }
      router.push("/dashboard/jobs");
    } catch (error: any) {
      toast("error", error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={saveJob} className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-2xl font-black text-slate-950">{isEdit ? "Sua viec lam" : "Tao viec lam"}</h1>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <input required className="rounded-lg border border-slate-300 px-4 py-3" placeholder="Chuc danh" value={form.title} onChange={(e) => updateForm("title", e.target.value)} />
          <input className="rounded-lg border border-slate-300 px-4 py-3" placeholder="Dia diem" value={form.location} onChange={(e) => updateForm("location", e.target.value)} />
          <input type="number" className="rounded-lg border border-slate-300 px-4 py-3" placeholder="Luong tu" value={form.salaryFrom} onChange={(e) => updateForm("salaryFrom", e.target.value)} />
          <input type="number" className="rounded-lg border border-slate-300 px-4 py-3" placeholder="Luong den" value={form.salaryTo} onChange={(e) => updateForm("salaryTo", e.target.value)} />
          <input type="number" step="0.5" className="rounded-lg border border-slate-300 px-4 py-3" placeholder="So nam kinh nghiem" value={form.yoe} onChange={(e) => updateForm("yoe", e.target.value)} />
          <input type="datetime-local" className="rounded-lg border border-slate-300 px-4 py-3" value={form.deadline} onChange={(e) => updateForm("deadline", e.target.value)} />
          <select className="rounded-lg border border-slate-300 px-4 py-3" value={form.status} onChange={(e) => updateForm("status", e.target.value)}>
            <option value="INACTIVE">INACTIVE</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="CLOSED">CLOSED</option>
          </select>
          <select className="rounded-lg border border-slate-300 px-4 py-3" value={form.categoryId} onChange={(e) => updateForm("categoryId", e.target.value)}>
            <option value="">Chon danh muc</option>
            {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-black text-slate-900">Mo ta cong viec</h2>
          <button type="button" disabled={aiLoading} onClick={generateJd} className="inline-flex items-center gap-2 rounded-lg bg-indigo-700 px-4 py-2 font-bold text-white disabled:opacity-60">
            <Sparkles className="h-4 w-4" />
            {aiLoading ? "Dang sinh..." : "AI sinh JD"}
          </button>
        </div>
        <textarea required rows={12} className="mt-4 w-full rounded-lg border border-slate-300 px-4 py-3 font-mono text-sm" value={form.description} onChange={(e) => updateForm("description", e.target.value)} />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-black text-slate-900">Vong tuyen dung</h2>
        <div className="mt-4 space-y-3">
          {rounds.map((round, index) => (
            <input
              key={index}
              className="w-full rounded-lg border border-slate-300 px-4 py-3"
              value={round.roundName}
              onChange={(event) => setRounds((prev) => prev.map((item, idx) => idx === index ? { ...item, roundName: event.target.value } : item))}
            />
          ))}
        </div>
        <button type="button" className="mt-4 rounded-lg border border-slate-300 px-4 py-2 text-sm font-bold" onClick={() => rounds.length < 3 && setRounds([...rounds, { roundIndex: rounds.length, roundName: `Vong ${rounds.length + 1}` }])}>
          Them vong
        </button>
      </div>

      <div className="flex justify-end">
        <button disabled={saving} className="rounded-lg bg-blue-700 px-6 py-3 font-bold text-white disabled:opacity-60">
          {saving ? "Dang luu..." : "Luu"}
        </button>
      </div>
    </form>
  );
}
