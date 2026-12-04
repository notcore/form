import SubmissionForm from "@/components/submission-form";

export default function Home() {
  return (
    <main className="min-h-dvh bg-white px-5 py-8 text-black sm:px-8 sm:py-12">
      <div className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-5xl flex-col sm:min-h-[calc(100dvh-6rem)]">
        <nav aria-label="Navigasi halaman" className="flex items-center justify-between border-b border-black/10 pb-5">
          <span className="text-sm font-semibold tracking-[-0.02em]">PENGIRIMAN</span>
          <span className="text-xs font-medium tabular-nums text-black/50">01 <span className="px-1 text-blue-400">/</span> 01</span>
        </nav>

        <div className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <header className="max-w-sm">
            <p className="mb-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">
              <span aria-hidden="true" className="size-2 rounded-full bg-blue-400" />
              Formulir baru
            </p>
            <h1 className="text-[clamp(2.6rem,6vw,4.5rem)] font-semibold leading-[0.98] tracking-[-0.065em]">
              Kirim dengan<br />mudah.
            </h1>
            <p className="mt-6 max-w-xs text-[15px] leading-6 text-black/60">
              Isi nama, lalu tambahkan file presentasi atau tulis keterangan singkat.
            </p>
            <div className="mt-9 hidden items-center gap-3 text-xs text-black/50 lg:flex">
              <span className="h-px w-8 bg-blue-400" />
              File PPT hingga 10 MB · teks minimal 50 karakter
            </div>
          </header>

          <section aria-label="Detail pengiriman" className="w-full max-w-xl lg:justify-self-end">
            <SubmissionForm />
          </section>
        </div>

        <footer className="border-t border-black/10 pt-4 text-xs text-black/45">
          Informasi kamu hanya digunakan untuk pengiriman ini.
        </footer>
      </div>
    </main>
  );
}
