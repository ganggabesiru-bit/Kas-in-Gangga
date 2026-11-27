import { NextRequest, NextResponse } from "next/server";
import { gasGet } from "@/lib/gas";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const nama = (req.nextUrl.searchParams.get("nama") || "").trim().replace(/\s+/g, " ");
  if (nama.length < 2) return NextResponse.json({ taken: [] });
  try {
    const d = await gasGet({ action: "check", nama });
    return NextResponse.json({ taken: d.taken || [] });
  } catch {
    return NextResponse.json({ taken: [] });
  }
}
