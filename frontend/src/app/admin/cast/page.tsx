"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Loader2, Plus, Trash2, TriangleAlert, User } from "lucide-react";
import { actorsApi, directorsApi, producersApi, type ApiActor, type ApiDirector, type ApiProducer } from "@/lib/endpoints";
import { ApiError } from "@/lib/api";

type Tab = "actors" | "directors" | "producers";

export default function AdminCastPage() {
  const [tab, setTab] = useState<Tab>("actors");
  const [actors, setActors] = useState<ApiActor[] | null>(null);
  const [directors, setDirectors] = useState<ApiDirector[] | null>(null);
  const [producers, setProducers] = useState<ApiProducer[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [bio, setBio] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadAll = () => {
    actorsApi.list().then((r) => setActors(r.data)).catch((e) => setError(e instanceof ApiError ? e.message : "Failed to load actors."));
    directorsApi.list().then((r) => setDirectors(r.data)).catch((e) => setError(e instanceof ApiError ? e.message : "Failed to load directors."));
    producersApi.list().then((r) => setProducers(r.data)).catch((e) => setError(e instanceof ApiError ? e.message : "Failed to load producers."));
  };

  useEffect(loadAll, []);

  const resetForm = () => { setName(""); setImage(""); setBio(""); };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      if (tab === "actors") await actorsApi.create({ name: name.trim(), image: image.trim() || null, bio: bio.trim() || null });
      if (tab === "directors") await directorsApi.create({ name: name.trim(), bio: bio.trim() || null });
      if (tab === "producers") await producersApi.create({ name: name.trim(), bio: bio.trim() || null });
      resetForm();
      loadAll();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to add.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this entry? Movies referencing it will lose the link.")) return;
    try {
      if (tab === "actors") await actorsApi.remove(id);
      if (tab === "directors") await directorsApi.remove(id);
      if (tab === "producers") await producersApi.remove(id);
      loadAll();
    } catch (err) {
      alert(err instanceof ApiError ? err.message : "Failed to delete.");
    }
  };

  const list = tab === "actors" ? actors : tab === "directors" ? directors : producers;

  return (
    <div>
      <h3 className="font-bold text-2xl mb-8">Cast &amp; Crew</h3>

      <div className="flex items-center gap-2 p-1 bg-card border border-border rounded-xl mb-8 w-fit">
        {(["actors", "directors", "producers"] as Tab[]).map((t) => (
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
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-muted overflow-hidden flex items-center justify-center shrink-0">
                      {"image" in item && item.image ? (
                        <Image src={item.image as string} alt={item.name} width={40} height={40} className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-4 h-4 text-muted-foreground" />
                      )}
                    </div>
                    <span className="font-medium text-sm">{item.name}</span>
                  </div>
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
          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2 block">Name *</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-secondary border border-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" placeholder="Full name" />
          </div>
          {tab === "actors" && (
            <div>
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2 block">Photo URL</label>
              <input value={image} onChange={(e) => setImage(e.target.value)} className="w-full bg-secondary border border-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" placeholder="https://…" />
            </div>
          )}
          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2 block">Bio</label>
            <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} className="w-full bg-secondary border border-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
          </div>
          <button type="submit" disabled={submitting || !name.trim()} className="w-full bg-primary text-primary-foreground py-2.5 rounded-lg font-bold text-sm disabled:opacity-60 flex items-center justify-center gap-2">
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Add
          </button>
        </form>
      </div>
    </div>
  );
}
