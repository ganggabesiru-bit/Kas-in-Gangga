import { NextRequest, NextResponse } from "next/server";
import { gasPost } from "@/lib/gas";
export const dynamic = "force-dynamic";

const MAX = 3.5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "application/pdf"];

export async function POST(req: NextRequest) {
  try {
    const f = await req.formData();
    const nama = String(f.get("nama") || "").trim().replace(/\s+/g, " ");
    const divisi = String(f.get("divisi") || "").trim().replace(/\s+/g, " ");
    const bulan: string[] = JSON.parse(String(f.get("bulan") || "[]"));
    const file = f.get("file");

    if (nama.length < 2 || nama.length > 80) return err("Nama wajib diisi (2–80 karakter).");
    if (divisi.length < 2 || divisi.length > 80) return err("Divisi / jabatan wajib diisi.");
    if (!Array.isArray(bulan) || bulan.length === 0) return err("Pilih minimal satu bulan.");
    if (!(file instanceof File)) return err("Bukti pembayaran wajib diunggah.");
    if (!TYPES.includes(file.type)) return err("Format bukti harus JPG, PNG, atau PDF.");
    if (file.size > MAX) return err("Ukuran bukti maksimal 3,5 MB.");

    const b64 = Buffer.from(await file.arrayBuffer()).toString("base64");
    const d = await gasPost({ action: "submit", nama, divisi, bulan, fileName: file.name, mimeType: file.type, fileBase64: b64 });
    if (!d.ok) return err(d.error || "Gagal menyimpan data.", 409);
    return NextResponse.json({ ok: true, total: d.total, bulan: d.bulan });
  } catch {
    return err("Terjadi kesalahan server. Coba lagi.", 500);
  }
}

function err(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}
