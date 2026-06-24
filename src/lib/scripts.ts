import { promises as fs } from "fs";
import path from "path";
import { spawn } from "child_process";
import type {
  Script,
  ScriptsData,
  ScriptLanguage,
  ScriptRunResult,
} from "./types";

const ROOT = process.cwd();
const DATA_FILE = path.join(ROOT, "data", "scripts.json");
const SCRIPTS_DIR = path.join(ROOT, "scripts");

async function ensureDirs() {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.mkdir(SCRIPTS_DIR, { recursive: true });
}

export async function readScripts(): Promise<Script[]> {
  await ensureDirs();
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    const data: ScriptsData = JSON.parse(raw);
    return data.scripts;
  } catch {
    return [];
  }
}

async function writeScripts(scripts: Script[]) {
  await ensureDirs();
  await fs.writeFile(
    DATA_FILE,
    JSON.stringify({ scripts }, null, 2),
    "utf-8"
  );
}

export async function getScript(id: string): Promise<Script | undefined> {
  const scripts = await readScripts();
  return scripts.find((s) => s.id === id);
}

export async function createScript(
  input: Omit<Script, "id" | "createdAt" | "updatedAt" | "enabled"> & {
    enabled?: boolean;
  }
): Promise<Script> {
  const scripts = await readScripts();
  const now = new Date().toISOString();
  const script: Script = {
    ...input,
    id: crypto.randomUUID(),
    enabled: input.enabled ?? true,
    createdAt: now,
    updatedAt: now,
  };
  scripts.push(script);
  await writeScripts(scripts);
  return script;
}

export async function updateScript(
  id: string,
  patch: Partial<Omit<Script, "id" | "createdAt">>
): Promise<Script | null> {
  const scripts = await readScripts();
  const index = scripts.findIndex((s) => s.id === id);
  if (index === -1) return null;

  scripts[index] = {
    ...scripts[index],
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  await writeScripts(scripts);
  return scripts[index];
}

export async function deleteScript(id: string): Promise<boolean> {
  const scripts = await readScripts();
  const filtered = scripts.filter((s) => s.id !== id);
  if (filtered.length === scripts.length) return false;
  await writeScripts(filtered);
  return true;
}

export async function toggleScript(id: string): Promise<Script | null> {
  const script = await getScript(id);
  if (!script) return null;
  return updateScript(id, { enabled: !script.enabled });
}

function resolveScriptPath(filePath: string): string {
  const resolved = path.resolve(ROOT, filePath);
  if (!resolved.startsWith(SCRIPTS_DIR)) {
    throw new Error("Script path must be inside scripts/ directory");
  }
  return resolved;
}

function getRunner(language: ScriptLanguage, scriptPath: string) {
  switch (language) {
    case "powershell":
      return { cmd: "powershell.exe", args: ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", scriptPath] };
    case "batch":
      return { cmd: "cmd.exe", args: ["/c", scriptPath] };
    case "node":
      return { cmd: "node", args: [scriptPath] };
    case "python":
      return { cmd: "python", args: [scriptPath] };
    default:
      throw new Error(`Unsupported language: ${language}`);
  }
}

export function runScriptProcess(
  language: ScriptLanguage,
  filePath: string
): Promise<ScriptRunResult> {
  const scriptPath = resolveScriptPath(filePath);
  const { cmd, args } = getRunner(language, scriptPath);
  const start = Date.now();

  return new Promise((resolve) => {
    const child = spawn(cmd, args, {
      cwd: path.dirname(scriptPath),
      shell: false,
      windowsHide: true,
    });

    let stdout = "";
    let stderr = "";

    child.stdout?.on("data", (d) => { stdout += d.toString(); });
    child.stderr?.on("data", (d) => { stderr += d.toString(); });

    child.on("close", (code) => {
      const duration = Date.now() - start;
      const success = code === 0;
      resolve({
        success,
        output: stdout.trim() || stderr.trim() || (success ? "Script finalizat cu succes." : "Script eșuat."),
        error: success ? undefined : stderr.trim() || `Exit code: ${code}`,
        duration,
        exitCode: code,
      });
    });

    child.on("error", (err) => {
      resolve({
        success: false,
        output: "",
        error: err.message,
        duration: Date.now() - start,
        exitCode: null,
      });
    });
  });
}

export async function runScript(id: string): Promise<ScriptRunResult & { script: Script }> {
  const script = await getScript(id);
  if (!script) throw new Error("Script not found");
  if (!script.enabled) throw new Error("Script is disabled");

  await updateScript(id, { lastStatus: "running" });

  try {
    await fs.access(resolveScriptPath(script.filePath));
  } catch {
    const result: ScriptRunResult = {
      success: false,
      output: "",
      error: `Fișierul nu există: ${script.filePath}`,
      duration: 0,
      exitCode: null,
    };
    await updateScript(id, {
      lastStatus: "error",
      lastRun: new Date().toISOString(),
    });
    return { ...result, script: (await getScript(id))! };
  }

  const result = await runScriptProcess(script.language, script.filePath);
  const updated = await updateScript(id, {
    lastStatus: result.success ? "success" : "error",
    lastRun: new Date().toISOString(),
  });

  return { ...result, script: updated! };
}

export { SCRIPTS_DIR, DATA_FILE };
