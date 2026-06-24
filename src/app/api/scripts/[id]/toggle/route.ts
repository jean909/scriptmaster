import { NextResponse } from "next/server";
import { toggleScript } from "@/lib/scripts";

type Params = { params: Promise<{ id: string }> };

export async function POST(_req: Request, { params }: Params) {
  const { id } = await params;
  const script = await toggleScript(id);
  if (!script) {
    return NextResponse.json({ error: "Script negăsit" }, { status: 404 });
  }
  return NextResponse.json({ script });
}
