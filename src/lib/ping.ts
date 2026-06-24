import { spawn } from "child_process";
import type { PingResult } from "@/lib/asset-types";

export function pingHost(host: string): Promise<PingResult> {
  const start = Date.now();
  const isWin = process.platform === "win32";
  const args = isWin
    ? ["-n", "2", "-w", "1000", host]
    : ["-c", "2", "-W", "1", host];
  const cmd = isWin ? "ping" : "ping";

  return new Promise((resolve) => {
    const child = spawn(cmd, args, { windowsHide: true });
    let output = "";

    child.stdout?.on("data", (d) => { output += d.toString(); });
    child.stderr?.on("data", (d) => { output += d.toString(); });

    child.on("close", (code) => {
      const success = code === 0;
      let latencyMs: number | null = null;

      if (isWin) {
        const match = output.match(/Average\s*=\s*(\d+)ms/i) ||
          output.match(/time[<=](\d+)ms/i);
        if (match) latencyMs = parseInt(match[1], 10);
      } else {
        const match = output.match(/time[=<]([\d.]+)\s*ms/i);
        if (match) latencyMs = Math.round(parseFloat(match[1]));
      }

      resolve({
        host,
        success,
        output: output.trim().split("\n").slice(-4).join("\n"),
        latencyMs,
      });
    });

    child.on("error", (err) => {
      resolve({
        host,
        success: false,
        output: err.message,
        latencyMs: null,
      });
    });
  });
}
