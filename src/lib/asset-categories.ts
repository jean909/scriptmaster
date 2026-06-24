import type { AssetType } from "./asset-types";

export const ASSET_TYPES: {
  id: AssetType;
  label: string;
  color: string;
  description: string;
}[] = [
  {
    id: "anydesk",
    label: "AnyDesk",
    color: "#ef4444",
    description: "Conexiuni remote AnyDesk",
  },
  {
    id: "voip",
    label: "VoIP / Telefon",
    color: "#22c55e",
    description: "Telefoane IP, extensii, SIP",
  },
  {
    id: "printer",
    label: "Imprimantă",
    color: "#a855f7",
    description: "Imprimante de rețea",
  },
  {
    id: "server",
    label: "Server",
    color: "#f59e0b",
    description: "Servere, NAS, VM",
  },
  {
    id: "network",
    label: "Rețea",
    color: "#06b6d4",
    description: "Router, switch, AP, firewall",
  },
  {
    id: "other",
    label: "Altele",
    color: "#8b8ba3",
    description: "Orice alt dispozitiv",
  },
];

export function getAssetTypeMeta(type: AssetType) {
  return ASSET_TYPES.find((t) => t.id === type) ?? ASSET_TYPES[5];
}

export function getConnectUrl(asset: {
  type: AssetType;
  host: string | null;
  port: number | null;
  anydeskId: string | null;
}): string | null {
  if (asset.type === "anydesk" && asset.anydeskId) {
    return `anydesk:${asset.anydeskId}`;
  }
  if (asset.host && asset.type === "server") {
    const port = asset.port ?? 3389;
    return `rdp://full%20address=s:${asset.host}:${port}`;
  }
  if (asset.host) {
    const port = asset.port ? `:${asset.port}` : "";
    return `http://${asset.host}${port}`;
  }
  return null;
}
