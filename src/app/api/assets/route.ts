import { NextResponse } from "next/server";
import { createAsset, listAssets, getAssetStats } from "@/lib/db/assets";
import type { AssetInput } from "@/lib/asset-types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") ?? undefined;
  const search = searchParams.get("search") ?? undefined;
  const favorite = searchParams.get("favorite") === "1";
  const stats = searchParams.get("stats") === "1";

  const assets = listAssets({ type, search, favorite: favorite || undefined });
  const payload: Record<string, unknown> = { assets };
  if (stats) payload.stats = getAssetStats();

  return NextResponse.json(payload);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AssetInput;
    if (!body.name || !body.type) {
      return NextResponse.json(
        { error: "name și type sunt obligatorii" },
        { status: 400 }
      );
    }
    const asset = createAsset(body);
    return NextResponse.json({ asset }, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Eroare" },
      { status: 500 }
    );
  }
}
