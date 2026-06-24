"use client";

import { useState } from "react";
import {
  Star,
  Copy,
  ExternalLink,
  Trash2,
  Pencil,
  Wifi,
  Loader2,
  Check,
} from "lucide-react";
import type { Asset } from "@/lib/asset-types";
import { getAssetTypeMeta, getConnectUrl } from "@/lib/asset-categories";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

interface AssetCardProps {
  asset: Asset;
  onEdit: (asset: Asset) => void;
  onDelete: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onPing: (host: string) => Promise<{ success: boolean; latencyMs: number | null; output: string }>;
}

export function AssetCard({
  asset,
  onEdit,
  onDelete,
  onToggleFavorite,
  onPing,
}: AssetCardProps) {
  const meta = getAssetTypeMeta(asset.type);
  const [copied, setCopied] = useState<string | null>(null);
  const [pinging, setPinging] = useState(false);
  const [pingResult, setPingResult] = useState<string | null>(null);

  const copy = async (text: string, label: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 1500);
  };

  const connectUrl = getConnectUrl(asset);

  const handlePing = async () => {
    if (!asset.host) return;
    setPinging(true);
    setPingResult(null);
    try {
      const r = await onPing(asset.host);
      setPingResult(
        r.success
          ? `OK ${r.latencyMs != null ? `${r.latencyMs}ms` : ""}`
          : "Offline"
      );
    } catch {
      setPingResult("Eroare");
    } finally {
      setPinging(false);
    }
  };

  return (
    <Card className={cn("relative", asset.favorite && "border-primary/40")}>
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold truncate">{asset.name}</h3>
            <button onClick={() => onToggleFavorite(asset.id)}>
              <Star
                className={cn(
                  "h-4 w-4",
                  asset.favorite ? "fill-warning text-warning" : "text-muted"
                )}
              />
            </button>
          </div>
          {asset.location && (
            <p className="text-xs text-muted mt-0.5">{asset.location}</p>
          )}
        </div>
        <Badge color={meta.color}>{meta.label}</Badge>
      </div>

      <div className="space-y-1.5 text-sm mb-4">
        {asset.host && (
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted">IP</span>
            <code className="text-foreground">{asset.host}{asset.port ? `:${asset.port}` : ""}</code>
          </div>
        )}
        {asset.anydeskId && (
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted">AnyDesk</span>
            <code>{asset.anydeskId}</code>
          </div>
        )}
        {asset.phone && (
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted">Tel</span>
            <span>{asset.phone}{asset.extension ? ` ext. ${asset.extension}` : ""}</span>
          </div>
        )}
        {asset.model && (
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted">Model</span>
            <span className="truncate">{asset.model}</span>
          </div>
        )}
        {asset.notes && (
          <p className="text-xs text-muted line-clamp-2 pt-1">{asset.notes}</p>
        )}
      </div>

      {pingResult && (
        <p className={cn("text-xs mb-2", pingResult.startsWith("OK") ? "text-success" : "text-danger")}>
          Ping: {pingResult}
        </p>
      )}

      <div className="flex flex-wrap gap-1.5 pt-3 border-t border-border">
        {asset.host && (
          <>
            <Button size="sm" variant="secondary" onClick={() => copy(asset.host!, "ip")}>
              {copied === "ip" ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              IP
            </Button>
            <Button size="sm" variant="secondary" onClick={handlePing} disabled={pinging}>
              {pinging ? <Loader2 className="h-3 w-3 animate-spin" /> : <Wifi className="h-3 w-3" />}
              Ping
            </Button>
          </>
        )}
        {asset.anydeskId && (
          <Button size="sm" variant="secondary" onClick={() => copy(asset.anydeskId!, "ad")}>
            {copied === "ad" ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
            ID
          </Button>
        )}
        {connectUrl && (
          <a href={connectUrl}>
            <Button size="sm" variant="primary">
              <ExternalLink className="h-3 w-3" />
              Conectează
            </Button>
          </a>
        )}
        <Button size="sm" variant="ghost" onClick={() => onEdit(asset)}>
          <Pencil className="h-3 w-3" />
        </Button>
        <Button size="sm" variant="ghost" onClick={() => onDelete(asset.id)}>
          <Trash2 className="h-3 w-3 text-danger" />
        </Button>
      </div>
    </Card>
  );
}
