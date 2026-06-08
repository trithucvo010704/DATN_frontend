"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, setAuthSession } from "@/shared/api";
import { useToast } from "@/shared/toast";

export default function DashboardLoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [businessId, setBusinessId] = useState("");
  const [loading, setLoading] = useState(false);

  const loginDev = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      const payload = await api("/base/auth/dev-token", {
        method: "POST",
        body: { businessId },
        auth: false,
      });
      setAuthSession(payload);
      toast("success", "Dang nhap thanh cong");
      router.push("/dashboard");
    } catch (error: any) {
      toast("error", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <form onSubmit={loginDev} className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-sm font-bold uppercase tracking-wide text-blue-700">VTT Careers</p>
        <h1 className="mt-2 text-3xl font-black text-slate-950">Dang nhap HR</h1>
        <p className="mt-2 text-sm text-slate-600">Dung dev token trong moi truong demo de vao dashboard.</p>
        <div className="mt-6 space-y-4">
          <input
            className="w-full rounded-lg border border-slate-300 px-4 py-3"
            placeholder="Business ID"
            value={businessId}
            onChange={(event) => setBusinessId(event.target.value)}
          />
          <button disabled={loading} className="w-full rounded-lg bg-blue-700 px-4 py-3 font-bold text-white disabled:opacity-60">
            {loading ? "Dang dang nhap..." : "Lay dev token"}
          </button>
        </div>
      </form>
    </main>
  );
}
