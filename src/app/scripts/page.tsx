"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Switch } from "@/components/ui/Switch";
import { useScripts } from "@/hooks/useScripts";
import { CATEGORIES } from "@/lib/categories";
import { getCategoryMeta } from "@/lib/categories";
import type { ActivityCategory, ScriptLanguage } from "@/lib/types";
import { formatDate } from "@/lib/utils";

const LANGUAGES: { id: ScriptLanguage; label: string }[] = [
  { id: "powershell", label: "PowerShell" },
  { id: "batch", label: "Batch (.bat)" },
  { id: "node", label: "Node.js" },
  { id: "python", label: "Python" },
];

export default function ScriptsPage() {
  const { scripts, loading, create, remove, toggle } = useScripts();
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "custom" as ActivityCategory,
    language: "powershell" as ScriptLanguage,
    filePath: "scripts/",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await create(form);
      setForm({
        name: "",
        description: "",
        category: "custom",
        language: "powershell",
        filePath: "scripts/",
      });
      setShowForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Eroare");
    }
  };

  return (
    <AppShell>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Scripturi</h1>
          <p className="text-muted mt-1">
            Adaugă și gestionează scripturile tale
          </p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4" />
          Adaugă Script
        </Button>
      </div>

      {showForm && (
        <Card className="mb-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-muted block mb-1">Nume</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:border-primary"
                  placeholder="Ex: Deploy Production"
                />
              </div>
              <div>
                <label className="text-sm text-muted block mb-1">Cale fișier</label>
                <input
                  required
                  value={form.filePath}
                  onChange={(e) => setForm({ ...form, filePath: e.target.value })}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:border-primary"
                  placeholder="scripts/my-script.ps1"
                />
              </div>
              <div>
                <label className="text-sm text-muted block mb-1">Categorie</label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value as ActivityCategory })
                  }
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:border-primary"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm text-muted block mb-1">Limbaj</label>
                <select
                  value={form.language}
                  onChange={(e) =>
                    setForm({ ...form, language: e.target.value as ScriptLanguage })
                  }
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:border-primary"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="text-sm text-muted block mb-1">Descriere</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:border-primary resize-none"
                rows={2}
                placeholder="Ce face acest script?"
              />
            </div>
            {error && <p className="text-danger text-sm">{error}</p>}
            <div className="flex gap-2">
              <Button type="submit">Salvează</Button>
              <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>
                Anulează
              </Button>
            </div>
          </form>
        </Card>
      )}

      <Card>
        {loading ? (
          <p className="text-muted">Se încarcă...</p>
        ) : scripts.length === 0 ? (
          <p className="text-muted">Niciun script. Adaugă primul!</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-muted text-left">
                  <th className="pb-3 font-medium">Nume</th>
                  <th className="pb-3 font-medium">Categorie</th>
                  <th className="pb-3 font-medium">Limbaj</th>
                  <th className="pb-3 font-medium">Ultima rulare</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Activ</th>
                  <th className="pb-3 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {scripts.map((script) => {
                  const cat = getCategoryMeta(script.category);
                  return (
                    <tr key={script.id} className="border-b border-border/50">
                      <td className="py-3">
                        <p className="font-medium">{script.name}</p>
                        <p className="text-xs text-muted">{script.filePath}</p>
                      </td>
                      <td className="py-3">
                        <Badge color={cat.color}>{cat.label}</Badge>
                      </td>
                      <td className="py-3 uppercase text-muted">{script.language}</td>
                      <td className="py-3 text-muted">{formatDate(script.lastRun)}</td>
                      <td className="py-3">
                        {script.lastStatus === "success" && (
                          <span className="text-success">OK</span>
                        )}
                        {script.lastStatus === "error" && (
                          <span className="text-danger">Eroare</span>
                        )}
                        {!script.lastStatus && <span className="text-muted">—</span>}
                      </td>
                      <td className="py-3">
                        <Switch
                          checked={script.enabled}
                          onChange={() => toggle(script.id)}
                        />
                      </td>
                      <td className="py-3">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => remove(script.id)}
                        >
                          <Trash2 className="h-4 w-4 text-danger" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <p className="text-xs text-muted mt-4">
        Pune scripturile în folderul <code className="text-foreground">scripts/</code> și
        referențiază calea relativă (ex: scripts/deploy.ps1).
      </p>
    </AppShell>
  );
}
