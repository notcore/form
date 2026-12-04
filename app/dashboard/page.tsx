import Link from "next/link";

type SubmissionPreview = {
  id: string;
  name: string;
  text: string | null;
  fileName: string | null;
  fileSize: string | null;
  downloadUrl: string | null;
  createdAt: string;
};

// Static preview rows for the FE. Replace with records from Supabase later.
const submissions: SubmissionPreview[] = [
  {
    id: "8a43d1c2",
    name: "Nadia Putri",
    text: "Ringkasan materi presentasi untuk tugas kelompok, disertai poin pembahasan utama.",
    fileName: "presentasi-kelompok.pptx",
    fileSize: "4.8 MB",
    downloadUrl: null,
    createdAt: "04 Des 2026, 14.32",
  },
  {
    id: "31f8b906",
    name: "Raka Pratama",
    text: "Berikut penjelasan singkat mengenai topik yang dipilih dan kesimpulan untuk dipresentasikan di kelas.",
    fileName: null,
    fileSize: null,
    downloadUrl: null,
    createdAt: "04 Des 2026, 13.08",
  },
  {
    id: "c61e2a75",
    name: "Salsa Anindya",
    text: null,
    fileName: "materi-presentasi.ppt",
    fileSize: "2.1 MB",
    downloadUrl: null,
    createdAt: "03 Des 2026, 16.47",
  },
];

function DownloadAction({ submission }: { submission: SubmissionPreview }) {
  if (!submission.fileName) {
    return <span className="text-black/50">—</span>;
  }

  if (!submission.downloadUrl) {
    return (
      <button
        type="button"
        disabled
        title="Tautan unduh tersedia setelah backend terhubung"
        className="text-black/45 underline underline-offset-4 disabled:cursor-not-allowed"
      >
        Unduh
      </button>
    );
  }

  return (
    <a
      href={submission.downloadUrl}
      download={submission.fileName}
      className="text-black underline underline-offset-4 hover:text-black/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
    >
      Unduh
    </a>
  );
}

export default function DashboardPage() {
  return (
    <main className="min-h-dvh bg-white px-5 py-8 text-black sm:px-8 sm:py-12">
      <div className="mx-auto w-full max-w-7xl">
        <nav
          aria-label="Navigasi halaman"
          className="flex items-center justify-between border-b border-black/15 pb-4"
        >
          <span className="text-sm font-medium">Kelompok 4</span>
          <Link
            href="/"
            className="text-sm text-black underline underline-offset-4 hover:text-black/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            Kembali ke form
          </Link>
        </nav>

        <header className="flex flex-col gap-2 py-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold">Pengiriman</h1>
            <p className="mt-2 text-sm text-black/60">
              Nama, teks, dan file yang dikirim melalui formulir.
            </p>
          </div>
          <p className="text-sm text-black/55">Data contoh · FE</p>
        </header>

        <section aria-label="Daftar pengiriman" className="overflow-hidden border border-black/15">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] border-collapse text-left text-sm">
              <caption className="sr-only">Daftar pengiriman formulir</caption>
              <thead>
                <tr className="border-b border-black/15 text-black/70">
                  <th scope="col" className="px-4 py-3 font-medium">ID</th>
                  <th scope="col" className="px-4 py-3 font-medium">Nama</th>
                  <th scope="col" className="px-4 py-3 font-medium">Teks</th>
                  <th scope="col" className="px-4 py-3 font-medium">File</th>
                  <th scope="col" className="px-4 py-3 font-medium">Waktu kirim</th>
                  <th scope="col" className="px-4 py-3 font-medium"><span className="sr-only">Aksi</span></th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((submission) => (
                  <tr key={submission.id} className="border-b border-black/10 align-top last:border-b-0">
                    <td className="whitespace-nowrap px-4 py-4 font-mono text-xs text-black/55">
                      {submission.id}
                    </td>
                    <th scope="row" className="whitespace-nowrap px-4 py-4 text-left font-medium">
                      {submission.name}
                    </th>
                    <td className="max-w-sm px-4 py-4 leading-5 text-black/70">
                      {submission.text ?? <span className="text-black/50">—</span>}
                    </td>
                    <td className="px-4 py-4">
                      {submission.fileName ? (
                        <span className="block min-w-44">
                          <span className="block max-w-52 truncate" title={submission.fileName}>
                            {submission.fileName}
                          </span>
                          <span className="mt-1 block text-xs text-black/55">
                            {submission.fileSize}
                          </span>
                        </span>
                      ) : (
                        <span className="text-black/50">—</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-black/65">
                      {submission.createdAt}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      <DownloadAction submission={submission} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="border-t border-black/10 px-4 py-3 text-xs text-black/55">
            Data dan file di halaman ini masih contoh. Unduhan aktif setelah backend memberikan tautan file.
          </p>
        </section>
      </div>
    </main>
  );
}
