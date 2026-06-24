import { promises as fs } from "fs";
import os from "os";
import path from "path";
import { spawn } from "child_process";
import { exec } from "child_process";
import { promisify } from "util";
import type { DriveInfo, FsEntry, ListDirResult, SystemInfo } from "./system-types";

const execAsync = promisify(exec);

export function resolveSafePath(input: string): string {
  const resolved = path.resolve(input || os.homedir());
  return resolved;
}

export async function pathExists(p: string): Promise<boolean> {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function getWindowsDrives(): Promise<DriveInfo[]> {
  try {
    const { stdout } = await execAsync(
      `powershell -NoProfile -Command "Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3' | ForEach-Object { $total=[math]::Round($_.Size/1GB,2); $free=[math]::Round($_.FreeSpace/1GB,2); $used=if($_.Size -gt 0){[math]::Round((1-$_.FreeSpace/$_.Size)*100,1)}else{0}; Write-Output ($_.DeviceID + '|' + $_.VolumeName + '|' + $total + '|' + $free + '|' + $used) }"`,
      { windowsHide: true }
    );

    return stdout
      .trim()
      .split("\n")
      .filter(Boolean)
      .map((line) => {
        const [letter, label, total, free, used] = line.trim().split("|");
        return {
          letter: letter.replace(":", ""),
          label: label || "Local Disk",
          totalGB: parseFloat(total) || 0,
          freeGB: parseFloat(free) || 0,
          usedPercent: parseFloat(used) || 0,
        };
      });
  } catch {
    return [];
  }
}

function formatUptime(seconds: number): string {
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${d}z ${h}h ${m}m`;
}

export async function getSystemInfo(): Promise<SystemInfo> {
  const drives = process.platform === "win32" ? await getWindowsDrives() : [];
  const totalMem = os.totalmem();
  const freeMem = os.freemem();

  return {
    hostname: os.hostname(),
    username: os.userInfo().username,
    platform: `${os.type()} ${os.release()}`,
    arch: os.arch(),
    cpus: os.cpus().length,
    totalMemoryGB: Math.round((totalMem / 1024 ** 3) * 100) / 100,
    freeMemoryGB: Math.round((freeMem / 1024 ** 3) * 100) / 100,
    uptime: formatUptime(os.uptime()),
    homeDir: os.homedir(),
    drives,
  };
}

export async function listDirectory(dirPath: string): Promise<ListDirResult> {
  const resolved = resolveSafePath(dirPath);

  let stat;
  try {
    stat = await fs.stat(resolved);
  } catch {
    throw new Error(`Calea nu există: ${resolved}`);
  }

  if (!stat.isDirectory()) {
    throw new Error("Nu este un folder");
  }

  const names = await fs.readdir(resolved);
  const entries: FsEntry[] = [];

  for (const name of names) {
    const entryPath = path.join(resolved, name);
    try {
      const entryStat = await fs.stat(entryPath);
      entries.push({
        name,
        path: entryPath,
        type: entryStat.isDirectory() ? "directory" : "file",
        size: entryStat.isFile() ? entryStat.size : 0,
        modified: entryStat.mtime.toISOString(),
      });
    } catch {
      // skip inaccessible entries
    }
  }

  entries.sort((a, b) => {
    if (a.type !== b.type) return a.type === "directory" ? -1 : 1;
    return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
  });

  const parent = path.dirname(resolved);
  const hasParent = parent !== resolved;

  return {
    path: resolved,
    parent: hasParent ? parent : null,
    entries,
  };
}

export async function createFolder(dirPath: string): Promise<string> {
  const resolved = resolveSafePath(dirPath);
  await fs.mkdir(resolved, { recursive: true });
  return resolved;
}

export async function createFile(filePath: string, content = ""): Promise<string> {
  const resolved = resolveSafePath(filePath);
  await fs.mkdir(path.dirname(resolved), { recursive: true });
  await fs.writeFile(resolved, content, "utf-8");
  return resolved;
}

export async function deletePath(targetPath: string): Promise<void> {
  const resolved = resolveSafePath(targetPath);
  const stat = await fs.stat(resolved);

  if (stat.isDirectory()) {
    await fs.rm(resolved, { recursive: true, force: true });
  } else {
    await fs.unlink(resolved);
  }
}

export function openInExplorer(targetPath: string): void {
  const resolved = resolveSafePath(targetPath);
  if (process.platform === "win32") {
    spawn("explorer.exe", [resolved], { detached: true, stdio: "ignore" }).unref();
  } else if (process.platform === "darwin") {
    spawn("open", [resolved], { detached: true, stdio: "ignore" }).unref();
  } else {
    spawn("xdg-open", [resolved], { detached: true, stdio: "ignore" }).unref();
  }
}

export function openTerminalInFolder(targetPath: string): void {
  const resolved = resolveSafePath(targetPath);
  if (process.platform === "win32") {
    spawn(
      "powershell.exe",
      ["-NoExit", "-Command", `Set-Location '${resolved.replace(/'/g, "''")}'`],
      { detached: true, stdio: "ignore", shell: false }
    ).unref();
  } else {
    spawn(process.env.SHELL || "bash", [], {
      cwd: resolved,
      detached: true,
      stdio: "ignore",
    }).unref();
  }
}

export async function createProjectStructure(basePath: string, name: string): Promise<string> {
  const root = resolveSafePath(path.join(basePath, name));
  const dirs = ["src", "scripts", "data", "docs"];
  await fs.mkdir(root, { recursive: true });
  for (const dir of dirs) {
    await fs.mkdir(path.join(root, dir), { recursive: true });
  }
  await fs.writeFile(
    path.join(root, "README.md"),
    `# ${name}\n\nCreat cu ScriptMaster.\n`,
    "utf-8"
  );
  return root;
}

export function getQuickLocations(): { id: string; label: string; path: string }[] {
  const home = os.homedir();
  const locations = [
    { id: "home", label: "Home", path: home },
    { id: "desktop", label: "Desktop", path: path.join(home, "Desktop") },
    { id: "documents", label: "Documents", path: path.join(home, "Documents") },
    { id: "downloads", label: "Downloads", path: path.join(home, "Downloads") },
    { id: "scripts", label: "ScriptMaster Scripts", path: path.join(process.cwd(), "scripts") },
    { id: "project", label: "ScriptMaster", path: process.cwd() },
  ];

  return locations;
}

export function formatDate(iso?: string): string {
  if (!iso) return "Niciodată";
  return new Intl.DateTimeFormat("ro-RO", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(iso));
}
