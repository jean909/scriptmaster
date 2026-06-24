import { NextResponse } from "next/server";
import { getSystemInfo, getQuickLocations } from "@/lib/system";

export async function GET() {
  try {
    const [info, locations] = await Promise.all([
      getSystemInfo(),
      Promise.resolve(getQuickLocations()),
    ]);
    return NextResponse.json({ info, locations });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Eroare" },
      { status: 500 }
    );
  }
}
