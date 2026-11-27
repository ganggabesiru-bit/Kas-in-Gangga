import { NextResponse } from "next/server";
import { gasGet } from "@/lib/gas";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const d = await gasGet({ action: "config" });
    if (!d.ok) throw new Error(d.error);
    return NextResponse.json({ amount: d.amount, months: d.months });
  } catch {
    return NextResponse.json({ error: "Gagal memuat pengaturan kas." }, { status: 502 });
  }
}
