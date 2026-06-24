import { NextResponse } from "next/server";
import {
  listDirectory,
  createFolder,
  createFile,
  deletePath,
  createProjectStructure,
} from "@/lib/system";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const dirPath = searchParams.get("path");

  if (!dirPath) {
    return NextResponse.json({ error: "path este obligatoriu" }, { status: 400 });
  }

  try {
    const result = await listDirectory(dirPath);
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Eroare" },
      { status: 400 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, path: targetPath, name, content, basePath } = body;

    switch (action) {
      case "mkdir": {
        if (!targetPath) {
          return NextResponse.json({ error: "path obligatoriu" }, { status: 400 });
        }
        const created = await createFolder(targetPath);
        return NextResponse.json({ path: created, message: "Folder creat" });
      }
      case "mkfile": {
        if (!targetPath) {
          return NextResponse.json({ error: "path obligatoriu" }, { status: 400 });
        }
        const created = await createFile(targetPath, content ?? "");
        return NextResponse.json({ path: created, message: "Fișier creat" });
      }
      case "project": {
        if (!name) {
          return NextResponse.json({ error: "name obligatoriu" }, { status: 400 });
        }
        const root = await createProjectStructure(basePath || "", name);
        return NextResponse.json({ path: root, message: "Proiect creat" });
      }
      default:
        return NextResponse.json({ error: "Acțiune necunoscută" }, { status: 400 });
    }
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Eroare" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const targetPath = searchParams.get("path");

  if (!targetPath) {
    return NextResponse.json({ error: "path obligatoriu" }, { status: 400 });
  }

  try {
    await deletePath(targetPath);
    return NextResponse.json({ success: true, message: "Șters" });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Eroare" },
      { status: 500 }
    );
  }
}
