"use client";

import { useCallback, useEffect, useState } from "react";
import type { Script, ScriptRunResult } from "@/lib/types";

export function useScripts() {
  const [scripts, setScripts] = useState<Script[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch("/api/scripts");
      if (!res.ok) throw new Error("Failed to load scripts");
      const data = await res.json();
      setScripts(data.scripts);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const toggle = async (id: string) => {
    const res = await fetch(`/api/scripts/${id}/toggle`, { method: "POST" });
    if (!res.ok) throw new Error("Toggle failed");
    const data = await res.json();
    setScripts((prev) => prev.map((s) => (s.id === id ? data.script : s)));
    return data.script as Script;
  };

  const run = async (id: string): Promise<ScriptRunResult> => {
    const res = await fetch(`/api/scripts/${id}/run`, { method: "POST" });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Run failed");
    setScripts((prev) =>
      prev.map((s) => (s.id === id ? data.script : s))
    );
    return data.result as ScriptRunResult;
  };

  const create = async (body: Record<string, unknown>) => {
    const res = await fetch("/api/scripts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Create failed");
    setScripts((prev) => [...prev, data.script]);
    return data.script as Script;
  };

  const remove = async (id: string) => {
    const res = await fetch(`/api/scripts/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Delete failed");
    setScripts((prev) => prev.filter((s) => s.id !== id));
  };

  return { scripts, loading, error, refresh, toggle, run, create, remove };
}
