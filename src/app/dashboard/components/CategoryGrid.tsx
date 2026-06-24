"use client";

import { ActivityCategory } from "@/lib/types";
import { CATEGORIES } from "@/lib/categories";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";

interface CategoryGridProps {
  scripts: { category: ActivityCategory; enabled: boolean }[];
  selected: ActivityCategory | "all";
  onSelect: (cat: ActivityCategory | "all") => void;
}

export function CategoryGrid({ scripts, selected, onSelect }: CategoryGridProps) {
  const counts = CATEGORIES.map((cat) => {
    const all = scripts.filter((s) => s.category === cat.id);
    const active = all.filter((s) => s.enabled);
    return { ...cat, total: all.length, active: active.length };
  });

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
      <button
        onClick={() => onSelect("all")}
        className={`text-left rounded-xl border p-4 transition-all ${
          selected === "all"
            ? "border-primary bg-primary/10"
            : "border-border bg-surface hover:border-primary/40"
        }`}
      >
        <p className="text-2xl font-bold">{scripts.length}</p>
        <p className="text-xs text-muted mt-1">Toate</p>
      </button>

      {counts.map((cat) => (
        <button
          key={cat.id}
          onClick={() => onSelect(cat.id)}
          className={`text-left rounded-xl border p-4 transition-all ${
            selected === cat.id
              ? "border-primary bg-primary/10"
              : "border-border bg-surface hover:border-primary/40"
          }`}
        >
          <p className="text-2xl font-bold" style={{ color: cat.color }}>
            {cat.active}
          </p>
          <p className="text-xs text-muted mt-1">{cat.label}</p>
          <p className="text-[10px] text-muted">{cat.active}/{cat.total} active</p>
        </button>
      ))}
    </div>
  );
}

export function StatsRow({
  total,
  active,
  lastRun,
}: {
  total: number;
  active: number;
  lastRun?: string;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-muted text-sm font-normal">Total Scripturi</CardTitle>
          <p className="text-3xl font-bold mt-1">{total}</p>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-muted text-sm font-normal">Active</CardTitle>
          <p className="text-3xl font-bold mt-1 text-success">{active}</p>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-muted text-sm font-normal">Ultima Rulare</CardTitle>
          <p className="text-lg font-semibold mt-1">
            {lastRun
              ? new Intl.DateTimeFormat("ro-RO", {
                  dateStyle: "short",
                  timeStyle: "short",
                }).format(new Date(lastRun))
              : "—"}
          </p>
        </CardHeader>
      </Card>
    </div>
  );
}
