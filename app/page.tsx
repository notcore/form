import Link from "next/link";
import SubmissionForm from "@/components/submission-form";

export default function Home() {
  return (
    <main className="min-h-dvh bg-white px-5 py-8 text-black sm:px-8 sm:py-12">
      <div className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-5xl flex-col sm:min-h-[calc(100dvh-6rem)]">
        
        <nav aria-label="Navigasi halaman" className="flex items-center justify-between border-b border-black/10 pb-5">
          <span className="text-sm font-semibold">Kelompok 4</span>
          <div className="flex justify-end pb-4">
          <Link
            href="/dashboard"
            className="text-sm font-medium text-black underline underline-offset-4 hover:text-black/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            Dashboard <span aria-hidden="true">↗</span>
          </Link>
        </div>
        </nav>

        <div className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <header className="max-w-sm">
            <h1 className="text-[clamp(2.6rem,6vw,4.5rem)] font-semibold leading-[0.98]">
              upload<br />
            </h1>
            <p className="mt-6 max-w-xs text-[15px] leading-6 text-black/60">
              uplaod cepet deadline 2 minggu
            </p>
            <div className="mt-9 hidden items-center gap-3 text-xs text-black/50 lg:flex">
              File PPT hingga 10 MB · teks minimal 50 karakter
            </div>
          </header>

          <section aria-label="Detail pengiriman" className="w-full max-w-xl lg:justify-self-end">
            <SubmissionForm />
          </section>
        </div>
      </div>
    </main>
  );
}
