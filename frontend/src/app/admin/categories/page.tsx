"use client";

import { useEffect, useState } from "react";
import { Loader2, Plus, Trash2, TriangleAlert } from "lucide-react";
import {
  categoriesApi, moodsApi, industriesApi, regionsApi,
  type ApiCategory, type ApiMood, type ApiIndustry, type ApiRegion,
} from "@/lib/endpoints";
import { ApiError } from "@/lib/api";

type Tab = "categories" | "moods" | "industries" | "regions";

const tabApis = { categories: categoriesApi, moods: moodsApi, industries: industriesApi, regions: regionsApi };

export default function AdminCategoriesPage() {
  const [tab, setTab] = useState<Tab>("categories");
  const [categories, setCategories] = useState<ApiCategory[] | null>(null);
  const [moods, setMoods] = useState<ApiMood[] | null>(null);
  const [industries, setIndustries] = useState<ApiIndustry[] | null>(null);
  const [regions, setRegions] = useState<ApiRegion[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadAll = () => {
    categoriesApi.list().then((r) => setCategories(r.data)).catch((e) => setError(e instanceof ApiError ? e.message : "Failed to load."));
    moodsApi.list().then((r) => setMoods(r.data)).catch((e) => setError(e instanceof ApiError ? e.message : "Failed to load."));
    industriesApi.list().then((r) => setIndustries(r.data)).catch((e) => setError(e instanceof ApiError ? e.message : "Failed to load."));
    regionsApi.list().then((r) => setRegions(r.data)).catch((e) => setError(e instanceof ApiError ? e.message : "Failed to load."));
  };

  useEffect(loadAll, []);

  const listFor: Record<Tab, { id: number; name: string }[] | null> = { categories, moods, industries, regions };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      await tabApis[tab].create(name.trim());
      setName("");
      loadAll();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to add.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this entry?")) return;
    try {
      await tabApis[tab].remove(id);
      loadAll();
    } catch (err) {
      alert(err instanceof ApiError ? err.message : "Failed to delete — it may still be linked to a movie.");
    }
  };

  const list = listFor[tab];

  return (
    <div>
      <h3 className="font-bold text-2xl mb-8">Categories &amp; Taxonomy</h3>

      <div className="flex items-center gap-2 p-1 bg-card border border-border rounded-xl mb-8 w-fit flex-wrap">
        {(["categories", "moods", "industries", "regions"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-6 py-2 rounded-lg font-bold text-sm capitalize transition-all ${tab === t ? "bg-primary text-primary-foreground" : "hover:bg-muted text-muted-foreground"}`}
          >
            {t}
          </button>
        ))}
      </div>

      {error && (
        <div className="flex items-center gap-2 text-destructive text-sm p-4 border border-destructive/30 bg-destructive/10 rounded-xl mb-6">
          <TriangleAlert className="w-4 h-4" /> {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          {!list && (
            <div className="flex items-center gap-2 text-muted-foreground py-16 justify-center">
              <Loader2 className="w-5 h-5 animate-spin" /> Loading…
            </div>
          )}
          {list && list.length === 0 && <p className="text-center text-muted-foreground py-16 text-sm">None yet — add one.</p>}
          {list && list.length > 0 && (
            <ul className="divide-y divide-border">
              {list.map((item) => (
                <li key={item.id} className="flex items-center justify-between px-6 py-4">
                  <span className="font-medium text-sm">{item.name}</span>
                  <button type="button" onClick={() => handleDelete(item.id)} className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-destructive transition-all" aria-label={`Delete ${item.name}`}>
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <form onSubmit={handleAdd} className="bg-card border border-border rounded-2xl p-6 space-y-4 h-fit">
          <h4 className="font-bold capitalize">Add {tab.slice(0, -1)}</h4>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-secondary border border-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            placeholder="Name"
          />
          <button type="submit" disabled={submitting || !name.trim()} className="w-full bg-primary text-primary-foreground py-2.5 rounded-lg font-bold text-sm disabled:opacity-60 flex items-center justify-center gap-2">
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Add
          </button>
        </form>
      </div>
    </div>
  );
}
