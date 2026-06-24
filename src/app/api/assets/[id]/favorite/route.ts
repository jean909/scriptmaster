import { NextResponse } from "next/server";
import { toggleFavorite } from "@/lib/db/assets";

type Params = { params: Promise<{ id: string }> };

export async function POST(_req: Request, { params }: Params) {
  const { id } = await params;
  const asset = toggleFavorite(id);
  if (!asset) {
    return NextResponse.json({ error: "Negăsit" }, { status: 404 });
  }
  return NextResponse.json({ asset });
}
