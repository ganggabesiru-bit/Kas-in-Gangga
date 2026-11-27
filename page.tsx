import PayForm from "./PayForm";

export default function Home() {
  return (
    <main>
      <section className="bg-forest text-white">
        <div className="mx-auto max-w-2xl px-5 py-14 sm:py-20">
          <p className="font-display text-sm tracking-wide text-sage">KAS.IN GANGGA</p>
          <h1 className="mt-3 font-display text-4xl font-bold leading-tight sm:text-5xl">Urus Kas, Tanpa Ribet.</h1>
          <p className="mt-4 max-w-md text-sage">
            Pilih bulan kas yang mau dibayar, scan QRIS, lalu unggah bukti transfer. Bendahara akan memeriksanya.
          </p>
          <a href="#bayar" className="mt-8 inline-block rounded-full bg-white px-6 py-3 font-semibold text-forest transition hover:bg-sage focus:outline-none focus-visible:ring-4 focus-visible:ring-sage">
            Bayar Kas Sekarang
          </a>
        </div>
      </section>
      <section id="bayar" className="mx-auto max-w-2xl px-5 py-10">
        <PayForm />
      </section>
      <footer className="pb-10 text-center text-sm text-moss">KAS.IN GANGGA · KKN</footer>
    </main>
  );
}
