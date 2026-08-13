"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Plus, X } from "lucide-react";

export interface SelectOption {
  id: number;
  name: string;
}

interface SearchableMultiSelectProps {
  label: string;
  options: SelectOption[];
  selectedIds: number[];
  onChange: (ids: number[]) => void;
  /** If provided, shows an "Add "<query>"" action when there's no exact match. */
  onAddNew?: (name: string) => Promise<SelectOption | null>;
  placeholder?: string;
  emptyMessage?: string;
}

export default function SearchableMultiSelect({
  label,
  options,
  selectedIds,
  onChange,
  onAddNew,
  placeholder = "Search…",
  emptyMessage = "No options yet.",
}: SearchableMultiSelectProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selected = options.filter((o) => selectedIds.includes(o.id));
  const trimmedQuery = query.trim();
  const filtered = options.filter(
    (o) => !selectedIds.includes(o.id) && o.name.toLowerCase().includes(trimmedQuery.toLowerCase())
  );
  const exactMatch = options.some((o) => o.name.toLowerCase() === trimmedQuery.toLowerCase());

  const toggleId = (id: number) => {
    onChange(selectedIds.includes(id) ? selectedIds.filter((x) => x !== id) : [...selectedIds, id]);
  };

  const handleAddNew = async () => {
    if (!onAddNew || !trimmedQuery) return;
    setAdding(true);
    try {
      const created = await onAddNew(trimmedQuery);
      if (created) {
        onChange([...selectedIds, created.id]);
        setQuery("");
      }
    } finally {
      setAdding(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2 block">
        {label}
      </label>

      {selected.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {selected.map((o) => (
            <span
              key={o.id}
              className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-primary text-primary-foreground"
            >
              {o.name}
              <button type="button" onClick={() => toggleId(o.id)} aria-label={`Remove ${o.name}`}>
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="relative">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setOpen(true)}
          placeholder={placeholder}
          className="w-full bg-secondary border border-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
        />
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
      </div>

      {open && (
        <div className="absolute z-20 mt-1 w-full bg-card border border-border rounded-lg shadow-xl max-h-56 overflow-y-auto">
          {filtered.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => { toggleId(o.id); setQuery(""); }}
              className="w-full flex items-center justify-between px-4 py-2 text-sm text-left hover:bg-muted transition-colors"
            >
              {o.name}
            </button>
          ))}

          {filtered.length === 0 && !trimmedQuery && (
            <p className="px-4 py-3 text-xs text-muted-foreground">{emptyMessage}</p>
          )}
          {filtered.length === 0 && trimmedQuery && !exactMatch && !onAddNew && (
            <p className="px-4 py-3 text-xs text-muted-foreground">No matches.</p>
          )}

          {onAddNew && trimmedQuery && !exactMatch && (
            <button
              type="button"
              onClick={handleAddNew}
              disabled={adding}
              className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-primary hover:bg-primary/10 transition-colors border-t border-border disabled:opacity-60"
            >
              <Plus className="w-4 h-4" />
              {adding ? "Adding…" : `Add "${trimmedQuery}"`}
            </button>
          )}
        </div>
      )}
    </div>
  );
}