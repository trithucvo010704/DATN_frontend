"use client";

import { useEffect, useState } from "react";
import { api } from "@/shared/api";
import { useToast } from "@/shared/toast";

export default function FormsPage() {
  const { toast } = useToast();
  const [forms, setForms] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [type, setType] = useState("APPLY_CONFIRM");

  const load = () => api("/base/forms").then((res) => setForms(Array.isArray(res) ? res : res?.data || [])).catch(() => setForms([]));

  useEffect(() => {
    load();
  }, []);

  const create = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await api("/base/forms", { method: "POST", body: { name, type } });
      setName("");
      toast("success", "Da tao form");
      load();
    } catch (error: any) {
      toast("error", error.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black text-slate-950">Mau email va form</h1>
        <p className="mt-2 text-slate-600">Quan ly mau noi dung cho cac su kien tuyen dung.</p>
      </div>
      <form onSubmit={create} className="grid max-w-2xl gap-3 rounded-xl border border-slate-200 bg-white p-5 md:grid-cols-[1fr_180px_auto]">
        <input required className="rounded-lg border border-slate-300 px-4 py-3" placeholder="Ten form" value={name} onChange={(e) => setName(e.target.value)} />
        <select className="rounded-lg border border-slate-300 px-4 py-3" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="APPLY_CONFIRM">Apply confirm</option>
          <option value="PASS">Pass</option>
          <option value="FAIL">Fail</option>
        </select>
        <button className="rounded-lg bg-blue-700 px-4 font-bold text-white">Them</button>
      </form>
      <div className="rounded-xl border border-slate-200 bg-white">
        {forms.map((form) => (
          <div key={form.id} className="border-b border-slate-100 p-4 last:border-b-0">
            <p className="font-bold text-slate-900">{form.name}</p>
            <p className="text-sm text-slate-500">{form.type}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
