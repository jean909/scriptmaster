import { NextResponse } from "next/server";
import { deleteScript, getScript, updateScript } from "@/lib/scripts";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  const { id } = await params;
  const script = await getScript(id);
  if (!script) {
    return NextResponse.json({ error: "Script negăsit" }, { status: 404 });
  }
  return NextResponse.json({ script });
}

export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params;
  const body = await request.json();
  const script = await updateScript(id, body);
  if (!script) {
    return NextResponse.json({ error: "Script negăsit" }, { status: 404 });
  }
  return NextResponse.json({ script });
}

export async function DELETE(_req: Request, { params }: Params) {
  const { id } = await params;
  const ok = await deleteScript(id);
  if (!ok) {
    return NextResponse.json({ error: "Script negăsit" }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
