export type AssetType =
  | "anydesk"
  | "voip"
  | "printer"
  | "server"
  | "network"
  | "other";

export interface Asset {
  id: string;
  type: AssetType;
  name: string;
  host: string | null;
  port: number | null;
  anydeskId: string | null;
  phone: string | null;
  extension: string | null;
  username: string | null;
  password: string | null;
  model: string | null;
  location: string | null;
  notes: string | null;
  favorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AssetInput {
  type: AssetType;
  name: string;
  host?: string | null;
  port?: number | null;
  anydeskId?: string | null;
  phone?: string | null;
  extension?: string | null;
  username?: string | null;
  password?: string | null;
  model?: string | null;
  location?: string | null;
  notes?: string | null;
  favorite?: boolean;
}

export interface PingResult {
  host: string;
  success: boolean;
  output: string;
  latencyMs: number | null;
}
