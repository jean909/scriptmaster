import { NextResponse } from "next/server";
import { runScript } from "@/lib/scripts";

type Params = { params: Promise<{ id: string }> };

export async function POST(_req: Request, { params }: Params) {
  const { id } = await params;
  try {
    const { script, ...result } = await runScript(id);
    return NextResponse.json({ script, result });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Eroare la rulare" },
      { status: 400 }
    );
  }
}
