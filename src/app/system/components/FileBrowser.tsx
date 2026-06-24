"use client";

import {
  Folder,
  File,
  ChevronRight,
  ArrowUp,
  Trash2,
  RefreshCw,
  HardDrive,
} from "lucide-react";
import type { ListDirResult } from "@/lib/system-types";
import { formatDate, formatBytes } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface FileBrowserProps {
  data: ListDirResult | null;
  loading: boolean;
  error: string | null;
  drives?: { letter: string; label: string }[];
  onBrowse: (path: string) => void;
  onDelete: (path: string) => Promise<void>;
  onRefresh: () => void;
}

export function FileBrowser({
  data,
  loading,
  error,
  drives,
  onBrowse,
  onDelete,
  onRefresh,
}: FileBrowserProps) {
  const handleDelete = async (path: string, name: string) => {
    if (!confirm(`Ștergi "${name}"?`)) return;
    await onDelete(path);
  };

  const parts = data?.path.split(/[/\\]/).filter(Boolean) ?? [];

  return (
    <Card className="flex flex-col min-h-[480px]">
      <div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
        <div className="flex items-center gap-1 text-sm min-w-0 flex-1 overflow-x-auto">
          {drives && drives.length > 0 && (
            <div className="flex gap-1 mr-2 shrink-0">
              {drives.map((d) => (
                <button
                  key={d.letter}
                  onClick={() => onBrowse(`${d.letter}:\\`)}
                  className="flex items-center gap-1 px-2 py-1 rounded-md hover:bg-surface-hover text-muted hover:text-foreground text-xs"
                >
                  <HardDrive className="h-3 w-3" />
                  {d.letter}:
                </button>
              ))}
            </div>
          )}
          {parts.map((part, i) => {
            const partial = parts.slice(0, i + 1);
            const isWindowsRoot = /^[A-Za-z]$/.test(part);
            const fullPath = isWindowsRoot && i === 0
              ? `${part}:\\`
              : (data?.path.includes("\\")
                  ? partial.join("\\")
                  : "/" + partial.join("/"));
            return (
              <span key={i} className="flex items-center shrink-0">
                {i > 0 && <ChevronRight className="h-3 w-3 text-muted mx-0.5" />}
                <button
                  onClick={() => onBrowse(fullPath)}
                  className="hover:text-primary transition-colors"
                >
                  {part}
                </button>
              </span>
            );
          })}
        </div>
        <div className="flex gap-1 shrink-0">
          {data?.parent && (
            <Button variant="ghost" size="sm" onClick={() => onBrowse(data.parent!)}>
              <ArrowUp className="h-4 w-4" />
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={onRefresh}>
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      {error && (
        <p className="text-danger text-sm mb-3">{error}</p>
      )}

      {loading && !data ? (
        <p className="text-muted text-sm">Se încarcă...</p>
      ) : (
        <div className="flex-1 overflow-y-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-muted text-left border-b border-border">
                <th className="pb-2 font-medium">Nume</th>
                <th className="pb-2 font-medium hidden md:table-cell">Mărime</th>
                <th className="pb-2 font-medium hidden lg:table-cell">Modificat</th>
                <th className="pb-2 w-10"></th>
              </tr>
            </thead>
            <tbody>
              {data?.entries.map((entry) => (
                <tr
                  key={entry.path}
                  className="border-b border-border/30 hover:bg-surface-hover group"
                >
                  <td className="py-2">
                    <button
                      onClick={() =>
                        entry.type === "directory"
                          ? onBrowse(entry.path)
                          : undefined
                      }
                      className={`flex items-center gap-2 text-left w-full ${
                        entry.type === "directory"
                          ? "hover:text-primary cursor-pointer"
                          : "cursor-default"
                      }`}
                    >
                      {entry.type === "directory" ? (
                        <Folder className="h-4 w-4 text-warning shrink-0" />
                      ) : (
                        <File className="h-4 w-4 text-muted shrink-0" />
                      )}
                      <span className="truncate">{entry.name}</span>
                    </button>
                  </td>
                  <td className="py-2 text-muted hidden md:table-cell">
                    {entry.type === "file" ? formatBytes(entry.size) : "—"}
                  </td>
                  <td className="py-2 text-muted hidden lg:table-cell">
                    {formatDate(entry.modified)}
                  </td>
                  <td className="py-2">
                    <button
                      onClick={() => handleDelete(entry.path, entry.name)}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:text-danger transition-opacity"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
              {data?.entries.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-muted">
                    Folder gol
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
