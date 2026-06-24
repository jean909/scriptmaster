"use client";

import { useState } from "react";
import type { Asset, AssetInput, AssetType } from "@/lib/asset-types";
import { ASSET_TYPES } from "@/lib/asset-categories";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";

const emptyForm: AssetInput = {
  type: "anydesk",
  name: "",
  host: "",
  port: null,
  anydeskId: "",
  phone: "",
  extension: "",
  username: "",
  password: "",
  model: "",
  location: "",
  notes: "",
  favorite: false,
};

interface AssetFormProps {
  initial?: Asset;
  onSubmit: (data: AssetInput) => Promise<void>;
  onCancel: () => void;
}

export function AssetForm({ initial, onSubmit, onCancel }: AssetFormProps) {
  const [form, setForm] = useState<AssetInput>(
    initial
      ? {
          type: initial.type,
          name: initial.name,
          host: initial.host ?? "",
          port: initial.port,
          anydeskId: initial.anydeskId ?? "",
          phone: initial.phone ?? "",
          extension: initial.extension ?? "",
          username: initial.username ?? "",
          password: initial.password ?? "",
          model: initial.model ?? "",
          location: initial.location ?? "",
          notes: initial.notes ?? "",
          favorite: initial.favorite,
        }
      : emptyForm
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (key: keyof AssetInput, value: unknown) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await onSubmit({
        ...form,
        host: form.host || null,
        anydeskId: form.anydeskId || null,
        phone: form.phone || null,
        extension: form.extension || null,
        username: form.username || null,
        password: form.password || null,
        model: form.model || null,
        location: form.location || null,
        notes: form.notes || null,
        port: form.port ? Number(form.port) : null,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Eroare");
    } finally {
      setSaving(false);
    }
  };

  const type = form.type as AssetType;

  return (
    <Card>
      <CardTitle className="mb-4">{initial ? "Editează" : "Adaugă conexiune"}</CardTitle>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-muted block mb-1">Tip</label>
            <select
              value={form.type}
              onChange={(e) => set("type", e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:border-primary"
            >
              {ASSET_TYPES.map((t) => (
                <option key={t.id} value={t.id}>{t.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm text-muted block mb-1">Nume *</label>
            <input
              required
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:border-primary"
              placeholder="Ex: PC Birou, Imprimanta HP"
            />
          </div>
          <div>
            <label className="text-sm text-muted block mb-1">IP / Host</label>
            <input
              value={form.host ?? ""}
              onChange={(e) => set("host", e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:border-primary"
              placeholder="192.168.1.100"
            />
          </div>
          <div>
            <label className="text-sm text-muted block mb-1">Port</label>
            <input
              type="number"
              value={form.port ?? ""}
              onChange={(e) => set("port", e.target.value ? Number(e.target.value) : null)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:border-primary"
              placeholder="3389, 5060, 9100"
            />
          </div>

          {(type === "anydesk" || type === "server") && (
            <div>
              <label className="text-sm text-muted block mb-1">AnyDesk ID</label>
              <input
                value={form.anydeskId ?? ""}
                onChange={(e) => set("anydeskId", e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:border-primary"
                placeholder="123 456 789"
              />
            </div>
          )}

          {(type === "voip" || type === "other") && (
            <>
              <div>
                <label className="text-sm text-muted block mb-1">Telefon</label>
                <input
                  value={form.phone ?? ""}
                  onChange={(e) => set("phone", e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:border-primary"
                  placeholder="+40..."
                />
              </div>
              <div>
                <label className="text-sm text-muted block mb-1">Extensie VoIP</label>
                <input
                  value={form.extension ?? ""}
                  onChange={(e) => set("extension", e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:border-primary"
                  placeholder="101"
                />
              </div>
            </>
          )}

          {(type === "printer" || type === "network") && (
            <div>
              <label className="text-sm text-muted block mb-1">Model</label>
              <input
                value={form.model ?? ""}
                onChange={(e) => set("model", e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:border-primary"
                placeholder="HP LaserJet, Ubiquiti UAP"
              />
            </div>
          )}

          <div>
            <label className="text-sm text-muted block mb-1">Locație</label>
            <input
              value={form.location ?? ""}
              onChange={(e) => set("location", e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:border-primary"
              placeholder="Birou, Depozit"
            />
          </div>
          <div>
            <label className="text-sm text-muted block mb-1">User</label>
            <input
              value={form.username ?? ""}
              onChange={(e) => set("username", e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="text-sm text-muted block mb-1">Parolă</label>
            <input
              type="password"
              value={form.password ?? ""}
              onChange={(e) => set("password", e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        <div>
          <label className="text-sm text-muted block mb-1">Note</label>
          <textarea
            value={form.notes ?? ""}
            onChange={(e) => set("notes", e.target.value)}
            rows={2}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:border-primary resize-none"
          />
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.favorite ?? false}
            onChange={(e) => set("favorite", e.target.checked)}
          />
          Favorite
        </label>

        {error && <p className="text-danger text-sm">{error}</p>}

        <div className="flex gap-2">
          <Button type="submit" disabled={saving}>
            {saving ? "Salvez..." : "Salvează"}
          </Button>
          <Button type="button" variant="ghost" onClick={onCancel}>
            Anulează
          </Button>
        </div>
      </form>
    </Card>
  );
}
