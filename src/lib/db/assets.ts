import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import type { Asset, AssetInput } from "@/lib/asset-types";

const DB_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "scriptmaster.db");

let db: Database.Database | null = null;

function getDb(): Database.Database {
  if (!db) {
    fs.mkdirSync(DB_DIR, { recursive: true });
    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
    initSchema(db);
  }
  return db;
}

function initSchema(database: Database.Database) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS assets (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      name TEXT NOT NULL,
      host TEXT,
      port INTEGER,
      anydesk_id TEXT,
      phone TEXT,
      extension TEXT,
      username TEXT,
      password TEXT,
      model TEXT,
      location TEXT,
      notes TEXT,
      favorite INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_assets_type ON assets(type);
    CREATE INDEX IF NOT EXISTS idx_assets_favorite ON assets(favorite);
    CREATE INDEX IF NOT EXISTS idx_assets_name ON assets(name);
  `);
}

function rowToAsset(row: Record<string, unknown>): Asset {
  return {
    id: row.id as string,
    type: row.type as Asset["type"],
    name: row.name as string,
    host: (row.host as string) ?? null,
    port: row.port != null ? (row.port as number) : null,
    anydeskId: (row.anydesk_id as string) ?? null,
    phone: (row.phone as string) ?? null,
    extension: (row.extension as string) ?? null,
    username: (row.username as string) ?? null,
    password: (row.password as string) ?? null,
    model: (row.model as string) ?? null,
    location: (row.location as string) ?? null,
    notes: (row.notes as string) ?? null,
    favorite: Boolean(row.favorite),
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

export function listAssets(filters?: {
  type?: string;
  search?: string;
  favorite?: boolean;
}): Asset[] {
  const database = getDb();
  let sql = "SELECT * FROM assets WHERE 1=1";
  const params: unknown[] = [];

  if (filters?.type && filters.type !== "all") {
    sql += " AND type = ?";
    params.push(filters.type);
  }
  if (filters?.favorite) {
    sql += " AND favorite = 1";
  }
  if (filters?.search) {
    sql += ` AND (
      name LIKE ? OR host LIKE ? OR anydesk_id LIKE ? OR
      phone LIKE ? OR location LIKE ? OR notes LIKE ? OR model LIKE ?
    )`;
    const q = `%${filters.search}%`;
    params.push(q, q, q, q, q, q, q);
  }

  sql += " ORDER BY favorite DESC, name ASC";

  const rows = database.prepare(sql).all(...params) as Record<string, unknown>[];
  return rows.map(rowToAsset);
}

export function getAsset(id: string): Asset | null {
  const row = getDb().prepare("SELECT * FROM assets WHERE id = ?").get(id) as
    | Record<string, unknown>
    | undefined;
  return row ? rowToAsset(row) : null;
}

export function createAsset(input: AssetInput): Asset {
  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  const database = getDb();

  database
    .prepare(
      `INSERT INTO assets (
        id, type, name, host, port, anydesk_id, phone, extension,
        username, password, model, location, notes, favorite, created_at, updated_at
      ) VALUES (
        @id, @type, @name, @host, @port, @anydeskId, @phone, @extension,
        @username, @password, @model, @location, @notes, @favorite, @createdAt, @updatedAt
      )`
    )
    .run({
      id,
      type: input.type,
      name: input.name,
      host: input.host ?? null,
      port: input.port ?? null,
      anydeskId: input.anydeskId ?? null,
      phone: input.phone ?? null,
      extension: input.extension ?? null,
      username: input.username ?? null,
      password: input.password ?? null,
      model: input.model ?? null,
      location: input.location ?? null,
      notes: input.notes ?? null,
      favorite: input.favorite ? 1 : 0,
      createdAt: now,
      updatedAt: now,
    });

  return getAsset(id)!;
}

export function updateAsset(id: string, input: Partial<AssetInput>): Asset | null {
  const existing = getAsset(id);
  if (!existing) return null;

  const merged = {
    type: input.type ?? existing.type,
    name: input.name ?? existing.name,
    host: input.host !== undefined ? input.host : existing.host,
    port: input.port !== undefined ? input.port : existing.port,
    anydeskId: input.anydeskId !== undefined ? input.anydeskId : existing.anydeskId,
    phone: input.phone !== undefined ? input.phone : existing.phone,
    extension: input.extension !== undefined ? input.extension : existing.extension,
    username: input.username !== undefined ? input.username : existing.username,
    password: input.password !== undefined ? input.password : existing.password,
    model: input.model !== undefined ? input.model : existing.model,
    location: input.location !== undefined ? input.location : existing.location,
    notes: input.notes !== undefined ? input.notes : existing.notes,
    favorite: input.favorite !== undefined ? input.favorite : existing.favorite,
    updatedAt: new Date().toISOString(),
  };

  getDb()
    .prepare(
      `UPDATE assets SET
        type = @type, name = @name, host = @host, port = @port,
        anydesk_id = @anydeskId, phone = @phone, extension = @extension,
        username = @username, password = @password, model = @model,
        location = @location, notes = @notes, favorite = @favorite,
        updated_at = @updatedAt
      WHERE id = @id`
    )
    .run({ id, ...merged, favorite: merged.favorite ? 1 : 0 });

  return getAsset(id);
}

export function deleteAsset(id: string): boolean {
  const result = getDb().prepare("DELETE FROM assets WHERE id = ?").run(id);
  return result.changes > 0;
}

export function toggleFavorite(id: string): Asset | null {
  const asset = getAsset(id);
  if (!asset) return null;
  return updateAsset(id, { favorite: !asset.favorite });
}

export function getAssetStats() {
  const database = getDb();
  const total = (database.prepare("SELECT COUNT(*) as c FROM assets").get() as { c: number }).c;
  const byType = database
    .prepare("SELECT type, COUNT(*) as c FROM assets GROUP BY type")
    .all() as { type: string; c: number }[];
  return { total, byType };
}
