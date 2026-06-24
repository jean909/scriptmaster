"use client";

import { useCallback, useEffect, useState } from "react";
import type { Asset, AssetInput, PingResult } from "@/lib/asset-types";

export function useAssets() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState({ type: "all", search: "", favorite: false });

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filter.type !== "all") params.set("type", filter.type);
      if (filter.search) params.set("search", filter.search);
      if (filter.favorite) params.set("favorite", "1");

      const res = await fetch(`/api/assets?${params}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setAssets(data.assets);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Eroare");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const create = async (input: AssetInput) => {
    const res = await fetch("/api/assets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    await refresh();
    return data.asset as Asset;
  };

  const update = async (id: string, input: Partial<AssetInput>) => {
    const res = await fetch(`/api/assets/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    await refresh();
    return data.asset as Asset;
  };

  const remove = async (id: string) => {
    const res = await fetch(`/api/assets/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Delete failed");
    await refresh();
  };

  const toggleFavorite = async (id: string) => {
    const res = await fetch(`/api/assets/${id}/favorite`, { method: "POST" });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    setAssets((prev) => prev.map((a) => (a.id === id ? data.asset : a)));
  };

  const ping = async (host: string): Promise<PingResult> => {
    const res = await fetch("/api/assets/ping", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ host }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data.result as PingResult;
  };

  return {
    assets,
    loading,
    error,
    filter,
    setFilter,
    refresh,
    create,
    update,
    remove,
    toggleFavorite,
    ping,
  };
}
