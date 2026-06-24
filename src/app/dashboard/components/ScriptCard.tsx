"use client";

import { useState } from "react";
import {
  Play,
  Loader2,
  CheckCircle2,
  XCircle,
  Clock,
} from "lucide-react";
import type { Script } from "@/lib/types";
import { getCategoryMeta } from "@/lib/categories";
import { formatDate } from "@/lib/utils";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";

interface ScriptCardProps {
  script: Script;
  onToggle: (id: string) => Promise<void>;
  onRun: (id: string) => Promise<void>;
}

export function ScriptCard({ script, onToggle, onRun }: ScriptCardProps) {
  const [running, setRunning] = useState(false);
  const [output, setOutput] = useState<string | null>(null);
  const [runError, setRunError] = useState(false);
  const category = getCategoryMeta(script.category);

  const handleRun = async () => {
    setRunning(true);
    setOutput(null);
    try {
      const res = await fetch(`/api/scripts/${script.id}/run`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setOutput(data.result.output);
      setRunError(!data.result.success);
      await onRun(script.id);
    } catch (e) {
      setOutput(e instanceof Error ? e.message : "Eroare");
      setRunError(true);
    } finally {
      setRunning(false);
    }
  };

  const statusIcon = {
    success: <CheckCircle2 className="h-4 w-4 text-success" />,
    error: <XCircle className="h-4 w-4 text-danger" />,
    running: <Loader2 className="h-4 w-4 animate-spin text-warning" />,
  };

  return (
    <Card className="flex flex-col gap-4 transition-colors hover:border-primary/30">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold truncate">{script.name}</h3>
            {!script.enabled && (
              <Badge className="text-muted">Dezactivat</Badge>
            )}
          </div>
          <p className="text-sm text-muted line-clamp-2">{script.description}</p>
        </div>
        <Badge color={category.color}>{category.label}</Badge>
      </div>

      <div className="flex items-center gap-4 text-xs text-muted">
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          {formatDate(script.lastRun)}
        </span>
        {script.lastStatus && statusIcon[script.lastStatus]}
        <span className="uppercase">{script.language}</span>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-border">
        <Switch
          checked={script.enabled}
          onChange={() => onToggle(script.id)}
          label={script.enabled ? "Activ" : "Inactiv"}
        />
        <Button
          size="sm"
          onClick={handleRun}
          disabled={!script.enabled || running}
        >
          {running ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Play className="h-4 w-4" />
          )}
          {running ? "Rulează..." : "Rulează"}
        </Button>
      </div>

      {output && (
        <pre
          className={`text-xs p-3 rounded-lg overflow-x-auto max-h-32 ${
            runError
              ? "bg-danger/10 text-danger border border-danger/20"
              : "bg-success/10 text-success border border-success/20"
          }`}
        >
          {output}
        </pre>
      )}
    </Card>
  );
}
