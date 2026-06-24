"use client";

import { useState } from "react";
import { Plus, Search, Star } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { useAssets } from "@/hooks/useAssets";
import { ASSET_TYPES } from "@/lib/asset-categories";
import type { Asset, AssetInput } from "@/lib/asset-types";
import { AssetCard } from "./components/AssetCard";
import { AssetForm } from "./components/AssetForm";
import { cn } from "@/lib/utils";

export default function AssetsPage() {
  const {
    assets,
    loading,
    filter,
    setFilter,
    create,
    update,
    remove,
    toggleFavorite,
    ping,
  } = useAssets();

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Asset | null>(null);

  const handleCreate = async (data: AssetInput) => {
    await create(data);
    setShowForm(false);
  };

  const handleUpdate = async (data: AssetInput) => {
    if (!editing) return;
    await update(editing.id, data);
    setEditing(null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Ștergi această conexiune?")) return;
    await remove(id);
  };

  return (
    <AppShell>
      <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold">Conexiuni</h1>
          <p className="text-muted mt-1">
            AnyDesk, VoIP, imprimante, servere — inventar local SQLite
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setShowForm(!showForm);
          }}
        >
          <Plus className="h-4 w-4" />
          Adaugă
        </Button>
      </div>

      {(showForm || editing) && (
        <div className="mb-8">
          <AssetForm
            initial={editing ?? undefined}
            onSubmit={editing ? handleUpdate : handleCreate}
            onCancel={() => {
              setShowForm(false);
              setEditing(null);
            }}
          />
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
          <input
            value={filter.search}
            onChange={(e) => setFilter({ ...filter, search: e.target.value })}
            placeholder="Caută IP, nume, AnyDesk ID, telefon..."
            className="w-full rounded-lg border border-border bg-background pl-10 pr-3 py-2 text-sm focus:outline-none focus:border-primary"
          />
        </div>
        <button
          onClick={() => setFilter({ ...filter, favorite: !filter.favorite })}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-lg border text-sm transition-colors",
            filter.favorite
              ? "border-warning bg-warning/10 text-warning"
              : "border-border text-muted hover:text-foreground"
          )}
        >
          <Star className="h-4 w-4" />
          Favorite
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => setFilter({ ...filter, type: "all" })}
          className={cn(
            "px-3 py-1.5 rounded-full text-xs font-medium border transition-colors",
            filter.type === "all"
              ? "border-primary bg-primary/15 text-primary"
              : "border-border text-muted hover:text-foreground"
          )}
        >
          Toate ({assets.length})
        </button>
        {ASSET_TYPES.map((t) => (
          <button
            key={t.id}
            onClick={() => setFilter({ ...filter, type: t.id })}
            className={cn(
              "px-3 py-1.5 rounded-full text-xs font-medium border transition-colors",
              filter.type === t.id
                ? "border-primary bg-primary/15 text-primary"
                : "border-border text-muted hover:text-foreground"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-muted">Se încarcă...</p>
      ) : assets.length === 0 ? (
        <p className="text-muted">
          Niciun asset. Adaugă primul AnyDesk, telefon VoIP sau imprimantă.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {assets.map((asset) => (
            <AssetCard
              key={asset.id}
              asset={asset}
              onEdit={(a) => {
                setShowForm(false);
                setEditing(a);
              }}
              onDelete={handleDelete}
              onToggleFavorite={toggleFavorite}
              onPing={ping}
            />
          ))}
        </div>
      )}
    </AppShell>
  );
}
