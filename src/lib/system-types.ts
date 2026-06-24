export interface DriveInfo {
  letter: string;
  label: string;
  totalGB: number;
  freeGB: number;
  usedPercent: number;
}

export interface SystemInfo {
  hostname: string;
  username: string;
  platform: string;
  arch: string;
  cpus: number;
  totalMemoryGB: number;
  freeMemoryGB: number;
  uptime: string;
  homeDir: string;
  drives: DriveInfo[];
}

export interface FsEntry {
  name: string;
  path: string;
  type: "file" | "directory";
  size: number;
  modified: string;
}

export interface ListDirResult {
  path: string;
  parent: string | null;
  entries: FsEntry[];
}

export interface QuickLocation {
  id: string;
  label: string;
  path: string;
  icon: string;
}
