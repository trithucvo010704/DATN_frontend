"use client";

import { useEffect, useState } from "react";
import { api } from "@/shared/api";
import { CategoryService } from "@/shared/services/category.service";
import { useToast } from "@/shared/toast";

export default function CategoriesPage() {
  const { toast } = useToast();
  const [categories, setCategories] = useState<any[]>([]);
  const [name, setName] = useState("");

  const load = () => CategoryService.getCategories().then(setCategories).catch(() => setCategories([]));

  useEffect(() => {
    load();
  }, []);

  const create = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await api("/base/categories", { method: "POST", body: { name, active: true } });
      setName("");
      toast("success", "Da tao danh muc");
      load();
    } catch (error: any) {
      toast("error", error.message);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-black text-slate-950">Danh muc viec lam</h1>
      <form onSubmit={create} className="flex max-w-xl gap-2">
        <input required className="flex-1 rounded-lg border border-slate-300 px-4 py-3" placeholder="Ten danh muc" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="rounded-lg bg-blue-700 px-4 font-bold text-white">Them</button>
      </form>
      <div className="rounded-xl border border-slate-200 bg-white">
        {categories.map((category) => (
          <div key={category.id} className="border-b border-slate-100 p-4 last:border-b-0">
            <p className="font-bold text-slate-900">{category.name}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
