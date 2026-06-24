import { NextResponse } from "next/server";
import { deleteAsset, getAsset, updateAsset } from "@/lib/db/assets";
import type { AssetInput } from "@/lib/asset-types";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  const { id } = await params;
  const asset = getAsset(id);
  if (!asset) {
    return NextResponse.json({ error: "Negăsit" }, { status: 404 });
  }
  return NextResponse.json({ asset });
}

export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params;
  const body = (await request.json()) as Partial<AssetInput>;
  const asset = updateAsset(id, body);
  if (!asset) {
    return NextResponse.json({ error: "Negăsit" }, { status: 404 });
  }
  return NextResponse.json({ asset });
}

export async function DELETE(_req: Request, { params }: Params) {
  const { id } = await params;
  const ok = deleteAsset(id);
  if (!ok) {
    return NextResponse.json({ error: "Negăsit" }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
