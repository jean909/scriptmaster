"use client";

import { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { useScripts } from "@/hooks/useScripts";
import type { ActivityCategory } from "@/lib/types";
import { ScriptCard } from "./components/ScriptCard";
import { CategoryGrid, StatsRow } from "./components/CategoryGrid";

export default function DashboardPage() {
  const { scripts, loading, refresh, toggle } = useScripts();
  const [filter, setFilter] = useState<ActivityCategory | "all">("all");

  const filtered = useMemo(() => {
    if (filter === "all") return scripts;
    return scripts.filter((s) => s.category === filter);
  }, [scripts, filter]);

  const activeCount = scripts.filter((s) => s.enabled).length;
  const lastRun = scripts
    .filter((s) => s.lastRun)
    .sort((a, b) => new Date(b.lastRun!).getTime() - new Date(a.lastRun!).getTime())[0]
    ?.lastRun;

  return (
    <AppShell>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted mt-1">
            Activează și rulează scripturi pentru diferite activități
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => refresh()}>
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      <div className="space-y-8">
        <StatsRow total={scripts.length} active={activeCount} lastRun={lastRun} />

        <div>
          <h2 className="text-lg font-semibold mb-4">Activități</h2>
          <CategoryGrid
            scripts={scripts}
            selected={filter}
            onSelect={setFilter}
          />
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-4">
            Scripturi {filter !== "all" && `— ${filter}`}
            <span className="text-muted font-normal text-sm ml-2">
              ({filtered.length})
            </span>
          </h2>

          {loading ? (
            <p className="text-muted">Se încarcă...</p>
          ) : filtered.length === 0 ? (
            <p className="text-muted">
              Niciun script în această categorie. Adaugă unul din pagina Scripturi.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filtered.map((script) => (
                <ScriptCard
                  key={script.id}
                  script={script}
                  onToggle={async (id) => { await toggle(id); }}
                  onRun={async () => { await refresh(); }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
