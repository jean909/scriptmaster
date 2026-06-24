"use client";

import { useEffect } from "react";
import { RefreshCw } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { useSystemInfo, useFileSystem } from "@/hooks/useSystem";
import { SystemInfoPanel } from "./components/SystemInfoPanel";
import { QuickActions } from "./components/QuickActions";
import { FileBrowser } from "./components/FileBrowser";

export default function SystemPage() {
  const { info, locations, loading: infoLoading, refresh: refreshInfo } = useSystemInfo();
  const {
    current,
    loading: fsLoading,
    error,
    browse,
    mkdir,
    mkfile,
    remove,
    openPath,
    createProject,
  } = useFileSystem();

  useEffect(() => {
    if (info?.homeDir && !current) {
      browse(info.homeDir);
    }
  }, [info?.homeDir, current, browse]);

  const currentPath = current?.path ?? info?.homeDir ?? "";

  return (
    <AppShell>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Sistem</h1>
          <p className="text-muted mt-1">
            Dashboard OS — navighează, creează foldere, deschide Explorer & Terminal
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={refreshInfo}>
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      {infoLoading && !info ? (
        <p className="text-muted">Se încarcă info sistem...</p>
      ) : info ? (
        <div className="space-y-8">
          <section>
            <h2 className="text-lg font-semibold mb-4">Info Sistem</h2>
            <SystemInfoPanel info={info} />
          </section>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2">
              <h2 className="text-lg font-semibold mb-4">File Manager</h2>
              <FileBrowser
                data={current}
                loading={fsLoading}
                error={error}
                drives={info.drives.map((d) => ({ letter: d.letter, label: d.label }))}
                onBrowse={browse}
                onDelete={remove}
                onRefresh={() => currentPath && browse(currentPath)}
              />
            </div>

            <div>
              <h2 className="text-lg font-semibold mb-4">Acțiuni</h2>
              <QuickActions
                currentPath={currentPath}
                locations={locations}
                onNavigate={browse}
                onMkdir={async (p) => { await mkdir(p); }}
                onMkfile={async (p) => { await mkfile(p); }}
                onOpen={openPath}
                onCreateProject={async (base, name) => { await createProject(base, name); }}
              />
            </div>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}
