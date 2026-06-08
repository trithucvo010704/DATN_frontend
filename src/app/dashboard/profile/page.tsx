"use client";

import { useEffect, useState } from "react";
import { api } from "@/shared/api";
import { useToast } from "@/shared/toast";

export default function CompanyProfilePage() {
  const { toast } = useToast();
  const [profile, setProfile] = useState<any>({ companyName: "", website: "", phone: "", address: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api("/base/business/profile").then((res) => setProfile((prev: any) => ({ ...prev, ...res }))).catch(() => undefined);
  }, []);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const res = await api("/base/business/profile", { method: "PUT", body: profile });
      setProfile({ ...profile, ...res });
      toast("success", "Da cap nhat ho so doanh nghiep");
    } catch (error: any) {
      toast("error", error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-black text-slate-950">Ho so doanh nghiep</h1>
        <p className="mt-2 text-slate-600">Thong tin nay duoc AI dung de viet JD va bai dang tot hon.</p>
      </div>
      <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-6 md:grid-cols-2">
        <input required className="rounded-lg border border-slate-300 px-4 py-3" placeholder="Ten cong ty" value={profile.companyName || ""} onChange={(e) => setProfile({ ...profile, companyName: e.target.value })} />
        <input className="rounded-lg border border-slate-300 px-4 py-3" placeholder="Website" value={profile.website || ""} onChange={(e) => setProfile({ ...profile, website: e.target.value })} />
        <input className="rounded-lg border border-slate-300 px-4 py-3" placeholder="Phone" value={profile.phone || ""} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
        <input className="rounded-lg border border-slate-300 px-4 py-3" placeholder="Dia chi" value={profile.address || ""} onChange={(e) => setProfile({ ...profile, address: e.target.value })} />
      </div>
      <button disabled={saving} className="rounded-lg bg-blue-700 px-6 py-3 font-bold text-white disabled:opacity-60">
        {saving ? "Dang luu..." : "Luu ho so"}
      </button>
    </form>
  );
}
