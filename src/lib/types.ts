export type ActivityCategory =
  | "automation"
  | "backup"
  | "devops"
  | "monitoring"
  | "utilities"
  | "custom";

export type ScriptLanguage = "powershell" | "batch" | "node" | "python";

export interface Script {
  id: string;
  name: string;
  description: string;
  category: ActivityCategory;
  language: ScriptLanguage;
  filePath: string;
  enabled: boolean;
  lastRun?: string;
  lastStatus?: "success" | "error" | "running";
  createdAt: string;
  updatedAt: string;
}

export interface ScriptRunResult {
  success: boolean;
  output: string;
  error?: string;
  duration: number;
  exitCode: number | null;
}

export interface ScriptsData {
  scripts: Script[];
}
