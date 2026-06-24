"use client";

import { useCallback, useEffect, useState } from "react";
import type { ListDirResult, SystemInfo } from "@/lib/system-types";

interface QuickLocation {
  id: string;
  label: string;
  path: string;
}

export function useSystemInfo() {
  const [info, setInfo] = useState<SystemInfo | null>(null);
  const [locations, setLocations] = useState<QuickLocation[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/system/info");
      const data = await res.json();
      if (res.ok) {
        setInfo(data.info);
        setLocations(data.locations);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { info, locations, loading, refresh };
}

export function useFileSystem(initialPath?: string) {
  const [current, setCurrent] = useState<ListDirResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const browse = useCallback(async (dirPath: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/system/fs?path=${encodeURIComponent(dirPath)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setCurrent(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Eroare");
    } finally {
      setLoading(false);
    }
  }, []);

  const mkdir = async (folderPath: string) => {
    const res = await fetch("/api/system/fs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "mkdir", path: folderPath }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    if (current) await browse(current.path);
    return data;
  };

  const mkfile = async (filePath: string, content = "") => {
    const res = await fetch("/api/system/fs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "mkfile", path: filePath, content }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    if (current) await browse(current.path);
    return data;
  };

  const remove = async (targetPath: string) => {
    const res = await fetch(
      `/api/system/fs?path=${encodeURIComponent(targetPath)}`,
      { method: "DELETE" }
    );
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    if (current) await browse(current.path);
  };

  const openPath = async (targetPath: string, type: "explorer" | "terminal" = "explorer") => {
    await fetch("/api/system/open", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: targetPath, type }),
    });
  };

  const createProject = async (basePath: string, name: string) => {
    const res = await fetch("/api/system/fs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "project", basePath, name }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    await browse(data.path);
    return data;
  };

  useEffect(() => {
    if (initialPath) browse(initialPath);
  }, [initialPath, browse]);

  return {
    current,
    loading,
    error,
    browse,
    mkdir,
    mkfile,
    remove,
    openPath,
    createProject,
  };
}
