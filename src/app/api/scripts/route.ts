import { NextResponse } from "next/server";
import { createScript, readScripts } from "@/lib/scripts";
import type { ActivityCategory, ScriptLanguage } from "@/lib/types";

export async function GET() {
  const scripts = await readScripts();
  return NextResponse.json({ scripts });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, description, category, language, filePath } = body;

    if (!name || !filePath || !category || !language) {
      return NextResponse.json(
        { error: "name, filePath, category și language sunt obligatorii" },
        { status: 400 }
      );
    }

    const script = await createScript({
      name,
      description: description || "",
      category: category as ActivityCategory,
      language: language as ScriptLanguage,
      filePath,
    });

    return NextResponse.json({ script }, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Eroare la creare" },
      { status: 500 }
    );
  }
}
