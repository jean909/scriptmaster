import { NextResponse } from "next/server";
import { pingHost } from "@/lib/ping";

export async function POST(request: Request) {
  const { host } = await request.json();
  if (!host) {
    return NextResponse.json({ error: "host obligatoriu" }, { status: 400 });
  }
  const result = await pingHost(host);
  return NextResponse.json({ result });
}
