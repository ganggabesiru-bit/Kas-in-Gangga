"use client";
import { useEffect, useMemo, useRef, useState } from "react";

type Config = { amount: number; months: string[] };
const rp = (n: number) => "Rp " + n.toLocaleString("id-ID");
const MAX = 3.5 * 1024 * 1024;
const OK_TYPES = ["image/jpeg", "image/png", "application/pdf"];

export default function PayForm() {
  const [cfg, setCfg] = useState<Config | null>(null);
  const [loadErr, setLoadErr] = useState("");
  const [nama, setNama] = useState("");
  const [divisi, setDivisi] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [taken, setTaken] = useState<string[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ total: number; bulan: string[] } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/config").then(r => r.json()).then(d => (d.error ? setLoadErr(d.error) : setCfg(d))).catch(() => setLoadErr("Gagal memuat data kas."));
  }, []);

  // cek bulan yang sudah pernah dikirim oleh nama ini
  useEffect(() => {
    const n = nama.trim();
    if (n.length < 2) { setTaken([]); return; }
    const t = setTimeout(() => {
      fetch("/api/check?nama=" + encodeURIComponent(n)).then(r => r.json()).then(d => {
        setTaken(d.taken || []);
        setPicked(p => p.filter(m => !(d.taken || []).includes(m)));
      }).catch(() => {});
    }, 500);
    return () => clearTimeout(t);
  }, [nama]);

  const total = useMemo(() => (cfg ? cfg.amount * picked.length : 0), [cfg, picked]);

  function pickFile(f: File | null) {
    setError("");
    if (!f) return setFile(null);
    if (!OK_TYPES.includes(f.type)) { setError("Format bukti harus JPG, PNG, atau PDF."); return setFile(null); }
    if (f.size > MAX) { setError("Ukuran bukti maksimal 3,5 MB."); return setFile(null); }
    setFile(f);
  }

  async function submit() {
    setError("");
    if (nama.trim().length < 2) return setError("Isi nama lengkap.");
    if (divisi.trim().length < 2) return setError("Isi divisi / jabatan.");
    if (!picked.length) return setError("Pilih minimal satu bulan.");
    if (!file) return setError("Unggah bukti pembayaran.");
    setBusy(true);
    const fd = new FormData();
    fd.set("nama", nama); fd.set("divisi", divisi); fd.set("bulan", JSON.stringify(picked)); fd.set("file", file);
    try {
      const r = await fetch("/api/submit", { method: "POST", body: fd });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setDone({ total: d.total, bulan: d.bulan });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal mengirim. Coba lagi.");
    } finally { setBusy(false); }
  }

  if (loadErr) return <p className="rounded-2xl bg-white p-6 text-red-700">{loadErr}</p>;
  if (!cfg) return <p className="p-6 text-moss">Memuat…</p>;

  if (done) return (
    <div className="rounded-3xl bg-white p-8 text-center shadow-sm">
      <h2 className="font-display text-2xl font-bold text-forest">Bukti terkirim</h2>
      <p className="mt-3">{rp(done.total)} untuk {done.bulan.join(", ")}.</p>
      <p className="mt-2 text-moss">Status kamu <b>Pending</b> sampai bendahara selesai memeriksa bukti.</p>
      <button onClick={() => { setDone(null); setPicked([]); setFile(null); if (fileRef.current) fileRef.current.value = ""; }}
        className="mt-6 rounded-full border border-forest px-5 py-2 font-semibold text-forest hover:bg-sage">Kirim untuk orang lain</button>
    </div>
  );

  const input = "mt-1 w-full rounded-xl border border-sage bg-white px-4 py-3 outline-none focus:border-forest focus:ring-2 focus:ring-sage";

  return (
    <div className="space-y-8">
      <div className="space-y-4 rounded-3xl bg-white p-6 shadow-sm">
        <h2 className="font-display text-xl font-bold text-forest">Data kamu</h2>
        <label className="block text-sm font-medium">Nama lengkap
          <input className={input} value={nama} onChange={e => setNama(e.target.value)} autoComplete="name" />
        </label>
        <label className="block text-sm font-medium">Divisi / jabatan
          <input className={input} value={divisi} onChange={e => setDivisi(e.target.value)} />
        </label>
      </div>

      <div className="rounded-3xl bg-white p-6 shadow-sm">
        <h2 className="font-display text-xl font-bold text-forest">Bulan yang dibayar</h2>
        <p className="mt-1 text-sm text-moss">Kas per bulan {rp(cfg.amount)}. Boleh pilih lebih dari satu.</p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {cfg.months.map(m => {
            const isTaken = taken.includes(m), on = picked.includes(m);
            return (
              <button key={m} type="button" disabled={isTaken} aria-pressed={on}
                onClick={() => setPicked(p => (on ? p.filter(x => x !== m) : [...p, m]))}
                className={`rounded-2xl border-2 px-3 py-4 text-left font-medium transition focus:outline-none focus-visible:ring-4 focus-visible:ring-sage
                  ${isTaken ? "cursor-not-allowed border-sage bg-mist text-moss/60" : on ? "border-forest bg-forest text-white" : "border-sage hover:border-moss"}`}>
                {m}
                {isTaken && <span className="mt-1 block text-xs font-normal">Sudah dikirim</span>}
              </button>
            );
          })}
        </div>
        {taken.length > 0 && (
          <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
            Bulan {taken.join(", ")} sudah dikirim dan sedang diperiksa atau sudah terverifikasi.
          </p>
        )}
      </div>

      {picked.length > 0 && (
        <div className="rounded-3xl bg-white p-6 text-center shadow-sm">
          <h2 className="font-display text-xl font-bold text-forest">Scan QRIS</h2>
          <img src="/qris.png" alt="QRIS pembayaran kas" className="mx-auto mt-4 w-64 max-w-full rounded-2xl border border-sage" />
          <p className="mt-4 text-sm text-moss">Total yang harus dibayar</p>
          <p className="font-display text-4xl font-bold text-forest">{rp(total)}</p>
          <p className="mt-1 text-sm">{picked.join(", ")}</p>
          <p className="mt-4 text-sm text-moss">Bayar sesuai nominal di atas. Setelah melakukan pembayaran, unggah bukti transaksi untuk diverifikasi oleh bendahara.</p>
        </div>
      )}

      <div className="rounded-3xl bg-white p-6 shadow-sm">
        <h2 className="font-display text-xl font-bold text-forest">Bukti pembayaran</h2>
        <p className="mt-1 text-sm text-moss">JPG, PNG, atau PDF, maksimal 3,5 MB.</p>
        <input ref={fileRef} type="file" accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
          onChange={e => pickFile(e.target.files?.[0] || null)}
          className="mt-3 block w-full text-sm file:mr-4 file:rounded-full file:border-0 file:bg-sage file:px-4 file:py-2 file:font-semibold file:text-forest" />
      </div>

      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      <button onClick={submit} disabled={busy}
        className="w-full rounded-full bg-forest py-4 font-semibold text-white transition hover:bg-moss disabled:opacity-60 focus:outline-none focus-visible:ring-4 focus-visible:ring-sage">
        {busy ? "Mengirim…" : "Kirim bukti pembayaran"}
      </button>
    </div>
  );
}
