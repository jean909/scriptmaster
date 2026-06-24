import { NextResponse } from "next/server";
import { openInExplorer, openTerminalInFolder } from "@/lib/system";

export async function POST(request: Request) {
  try {
    const { path: targetPath, type } = await request.json();

    if (!targetPath) {
      return NextResponse.json({ error: "path obligatoriu" }, { status: 400 });
    }

    if (type === "terminal") {
      openTerminalInFolder(targetPath);
      return NextResponse.json({ message: "Terminal deschis" });
    }

    openInExplorer(targetPath);
    return NextResponse.json({ message: "Deschis în Explorer" });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Eroare" },
      { status: 500 }
    );
  }
}
