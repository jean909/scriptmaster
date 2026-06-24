"use client";

import { useState } from "react";
import {
  FolderPlus,
  FilePlus,
  FolderOpen,
  Terminal,
  Rocket,
  Home,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";

interface QuickActionsProps {
  currentPath: string;
  locations: { id: string; label: string; path: string }[];
  onNavigate: (path: string) => void;
  onMkdir: (path: string) => Promise<void>;
  onMkfile: (path: string) => Promise<void>;
  onOpen: (path: string, type?: "explorer" | "terminal") => Promise<void>;
  onCreateProject: (basePath: string, name: string) => Promise<void>;
}

export function QuickActions({
  currentPath,
  locations,
  onNavigate,
  onMkdir,
  onMkfile,
  onOpen,
  onCreateProject,
}: QuickActionsProps) {
  const [folderName, setFolderName] = useState("");
  const [fileName, setFileName] = useState("");
  const [projectName, setProjectName] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setMsg(null);
    try {
      await fn();
      setMsg("Gata!");
      setFolderName("");
      setFileName("");
      setProjectName("");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Eroare");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardTitle className="text-sm mb-3">Locații rapide</CardTitle>
        <div className="flex flex-wrap gap-2">
          {locations.map((loc) => (
            <Button
              key={loc.id}
              variant="secondary"
              size="sm"
              onClick={() => onNavigate(loc.path)}
            >
              <Home className="h-3.5 w-3.5" />
              {loc.label}
            </Button>
          ))}
        </div>
      </Card>

      <Card>
        <CardTitle className="text-sm mb-3">Acțiuni rapide</CardTitle>
        <div className="space-y-3">
          <div className="flex gap-2">
            <input
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              placeholder="Nume folder nou"
              className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:border-primary"
            />
            <Button
              size="sm"
              disabled={!folderName || busy}
              onClick={() =>
                run(async () => {
                  const sep = currentPath.includes("\\") ? "\\" : "/";
                  await onMkdir(`${currentPath}${sep}${folderName}`);
                })
              }
            >
              <FolderPlus className="h-4 w-4" />
              Folder
            </Button>
          </div>

          <div className="flex gap-2">
            <input
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              placeholder="Nume fișier (ex: notes.txt)"
              className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:border-primary"
            />
            <Button
              size="sm"
              disabled={!fileName || busy}
              onClick={() =>
                run(async () => {
                  const sep = currentPath.includes("\\") ? "\\" : "/";
                  await onMkfile(`${currentPath}${sep}${fileName}`);
                })
              }
            >
              <FilePlus className="h-4 w-4" />
              Fișier
            </Button>
          </div>

          <div className="flex gap-2">
            <input
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="Nume proiect nou"
              className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:border-primary"
            />
            <Button
              size="sm"
              disabled={!projectName || busy}
              onClick={() =>
                run(async () => onCreateProject(currentPath, projectName))
              }
            >
              <Rocket className="h-4 w-4" />
              Proiect
            </Button>
          </div>

          <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onOpen(currentPath, "explorer")}
            >
              <FolderOpen className="h-4 w-4" />
              Deschide în Explorer
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onOpen(currentPath, "terminal")}
            >
              <Terminal className="h-4 w-4" />
              Deschide Terminal
            </Button>
          </div>

          {msg && (
            <p className={`text-xs ${msg === "Gata!" ? "text-success" : "text-danger"}`}>
              {msg}
            </p>
          )}
        </div>
      </Card>
    </div>
  );
}
